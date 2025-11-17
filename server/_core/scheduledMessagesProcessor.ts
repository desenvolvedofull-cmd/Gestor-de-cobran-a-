import { getDb } from '../db';
import { scheduledMessages, activeSessions } from '../../drizzle/schema';
import { eq, lte, and, or, isNull } from 'drizzle-orm';
import { sendWhatsAppMessage, formatPhoneNumber } from './whatsapp';
import { sendEmail } from './email';
import {
  getScheduledMessagesReadyForRetry,
  updateScheduledMessageRetry,
  markScheduledMessageAsRetryExhausted,
  createFailureNotification,
} from '../db';

/**
 * Processar mensagens agendadas que estão prontas para envio
 * Verifica se o usuário está com sessão ativa
 */
export async function processScheduledMessages() {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[ScheduledMessagesProcessor] Database not available');
      return;
    }

    // Buscar mensagens agendadas que estão prontas para envio
    const now = new Date();
    const messagesToSend = await db
      .select()
      .from(scheduledMessages)
      .where(
        and(
          eq(scheduledMessages.status, 'pending'),
          lte(scheduledMessages.scheduledFor, now)
        )
      )
      .limit(10); // Processar até 10 mensagens por vez

    console.log(`[ScheduledMessagesProcessor] Encontradas ${messagesToSend.length} mensagens para enviar`);

    for (const message of messagesToSend) {
      // Verificar se o usuário tem uma sessão ativa
      const userSession = await db
        .select()
        .from(activeSessions)
        .where(
          and(
            eq(activeSessions.userId, message.userId),
            lte(activeSessions.expiresAt, new Date()) // Sessão ainda válida
          )
        )
        .limit(1);

      if (userSession.length === 0) {
        console.log(`[ScheduledMessagesProcessor] Usuário ${message.userId} não tem sessão ativa. Mensagem ${message.id} não será enviada.`);
        continue; // Pular para a próxima mensagem
      }

      // Usuário tem sessão ativa, enviar mensagem
      try {
        if (message.messageType === 'whatsapp') {
          await sendScheduledWhatsAppMessage(db, message);
        } else if (message.messageType === 'email') {
          await sendScheduledEmail(db, message);
        }
      } catch (error) {
        console.error(`[ScheduledMessagesProcessor] Erro ao enviar mensagem ${message.id}:`, error);
        await handleMessageFailure(db, message, error);
      }
    }
  } catch (error) {
    console.error('[ScheduledMessagesProcessor] Erro ao processar mensagens agendadas:', error);
  }
}

/**
 * Enviar mensagem WhatsApp agendada
 */
async function sendScheduledWhatsAppMessage(db: any, message: any) {
  // Buscar dados do cliente
  const customers = await db
    .select()
    .from(require('../../drizzle/schema').customers)
    .where(eq(require('../../drizzle/schema').customers.id, message.customerId))
    .limit(1);

  if (customers.length === 0) {
    throw new Error('Cliente não encontrado');
  }

  const customer = customers[0];
  const phone = formatPhoneNumber(customer.whatsappPhone);

  // Enviar mensagem
  const result = await sendWhatsAppMessage({
    to: phone,
    body: message.body
  });

  if (result.success) {
    // Atualizar status como enviado
    await db
      .update(scheduledMessages)
      .set({
        status: 'sent',
        sentAt: new Date()
      })
      .where(eq(scheduledMessages.id, message.id));

    console.log(`[ScheduledMessagesProcessor] Mensagem WhatsApp ${message.id} enviada com sucesso`);
  } else {
    throw new Error(result.error || 'Erro ao enviar mensagem WhatsApp');
  }
}

/**
 * Enviar email agendado
 */
async function sendScheduledEmail(db: any, message: any) {
  // Buscar dados do cliente
  const customers = await db
    .select()
    .from(require('../../drizzle/schema').customers)
    .where(eq(require('../../drizzle/schema').customers.id, message.customerId))
    .limit(1);

  if (customers.length === 0) {
    throw new Error('Cliente não encontrado');
  }

  const customer = customers[0];

  if (!customer.email) {
    throw new Error('Cliente não tem email cadastrado');
  }

  // Enviar email
  const result = await sendEmail({
    to: customer.email,
    subject: message.subject || 'Mensagem do Gestor de Cobranças',
    html: message.body
  });

  if (result.success) {
    // Atualizar status como enviado
    await db
      .update(scheduledMessages)
      .set({
        status: 'sent',
        sentAt: new Date()
      })
      .where(eq(scheduledMessages.id, message.id));

    console.log(`[ScheduledMessagesProcessor] Email ${message.id} enviado com sucesso`);
  } else {
    throw new Error(result.error || 'Erro ao enviar email');
  }
}

/**
 * Processar retry automático de mensagens que falharam
 */
export async function processMessageRetries() {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[ScheduledMessagesProcessor] Database not available');
      return;
    }

    // Buscar mensagens prontas para retry
    const messagesToRetry = await getScheduledMessagesReadyForRetry();
    console.log(`[ScheduledMessagesProcessor] Encontradas ${messagesToRetry.length} mensagens para retry`);

    for (const message of messagesToRetry) {
      // Verificar se o usuário tem uma sessão ativa
      const userSession = await db
        .select()
        .from(activeSessions)
        .where(
          and(
            eq(activeSessions.userId, message.userId),
            lte(activeSessions.expiresAt, new Date())
          )
        )
        .limit(1);

      if (userSession.length === 0) {
        console.log(`[ScheduledMessagesProcessor] Usuário ${message.userId} não tem sessão ativa. Retry da mensagem ${message.id} será adiado.`);
        // Agendar para tentar novamente em 1 hora
        const nextRetry = new Date(Date.now() + 60 * 60 * 1000);
        await updateScheduledMessageRetry(message.id, message.retryCount, nextRetry);
        continue;
      }

      // Tentar enviar novamente
      try {
        if (message.messageType === 'whatsapp') {
          await sendScheduledWhatsAppMessage(db, message);
        } else if (message.messageType === 'email') {
          await sendScheduledEmail(db, message);
        }

        // Sucesso - atualizar status
        await db
          .update(scheduledMessages)
          .set({
            status: 'sent',
            sentAt: new Date(),
            retryCount: message.retryCount,
            updatedAt: new Date(),
          })
          .where(eq(scheduledMessages.id, message.id));

        console.log(`[ScheduledMessagesProcessor] Mensagem ${message.id} enviada com sucesso no retry ${message.retryCount}`);
      } catch (error) {
        console.error(`[ScheduledMessagesProcessor] Erro ao fazer retry da mensagem ${message.id}:`, error);
        await handleMessageFailure(db, message, error);
      }
    }
  } catch (error) {
    console.error('[ScheduledMessagesProcessor] Erro ao processar retries:', error);
  }
}

/**
 * Lidar com falha de mensagem e criar notificação
 */
async function handleMessageFailure(db: any, message: any, error: any) {
  const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
  const newRetryCount = message.retryCount + 1;
  const maxRetries = message.maxRetries || 3;

  if (newRetryCount >= maxRetries) {
    // Tentativas esgotadas
    await markScheduledMessageAsRetryExhausted(message.id, errorMessage);
    console.log(`[ScheduledMessagesProcessor] Tentativas esgotadas para mensagem ${message.id}`);
  } else {
    // Agendar próxima tentativa (exponential backoff: 5 min, 15 min, 1 hora)
    const backoffMinutes = [5, 15, 60][newRetryCount - 1] || 60;
    const nextRetryAt = new Date(Date.now() + backoffMinutes * 60 * 1000);
    await updateScheduledMessageRetry(message.id, newRetryCount, nextRetryAt, errorMessage);
    console.log(`[ScheduledMessagesProcessor] Próxima tentativa para mensagem ${message.id} em ${backoffMinutes} minutos`);
  }

  // Criar notificação de falha
  try {
    await createFailureNotification(
      message.userId,
      message.id,
      message.customerId,
      message.debtId,
      errorMessage,
      newRetryCount,
      maxRetries
    );
    console.log(`[ScheduledMessagesProcessor] Notificação de falha criada para mensagem ${message.id}`);
  } catch (notificationError) {
    console.error(`[ScheduledMessagesProcessor] Erro ao criar notificação de falha:`, notificationError);
  }
}

/**
 * Limpar sessões expiradas
 */
export async function cleanupExpiredSessions() {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[ScheduledMessagesProcessor] Database not available');
      return;
    }

    const now = new Date();
    const result = await db
      .delete(activeSessions)
      .where(lte(activeSessions.expiresAt, now));

    console.log(`[ScheduledMessagesProcessor] Sessões expiradas removidas`);
  } catch (error) {
    console.error('[ScheduledMessagesProcessor] Erro ao limpar sessões expiradas:', error);
  }
}

/**
 * Iniciar processador de mensagens agendadas
 * Executa a cada 1 minuto
 */
export function startScheduledMessagesProcessor() {
  console.log('[ScheduledMessagesProcessor] Iniciando processador de mensagens agendadas');

  // Processar mensagens a cada 1 minuto
  setInterval(() => {
    processScheduledMessages();
  }, 60 * 1000); // 1 minuto

  // Processar retries a cada 2 minutos
  setInterval(() => {
    processMessageRetries();
  }, 2 * 60 * 1000); // 2 minutos

  // Limpar sessões expiradas a cada 30 minutos
  setInterval(() => {
    cleanupExpiredSessions();
  }, 30 * 60 * 1000); // 30 minutos
}
