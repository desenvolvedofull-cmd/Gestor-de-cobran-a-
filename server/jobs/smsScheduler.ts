import { getDb } from "../db";
import { getTwilioService } from "../services/twilioService";
import { eq, lte, and } from "drizzle-orm";
import { scheduledMessages, twilioConfigs } from "../../drizzle/schema";

/**
 * Job scheduler para enviar SMS agendados automaticamente
 * Executa a cada minuto para verificar se há mensagens para enviar
 */
export async function initSMSScheduler() {
  console.log("[SMS Scheduler] Iniciando scheduler de SMS agendados");

  // Executa a cada minuto (60000 ms)
  setInterval(async () => {
    try {
      await processPendingSMS();
    } catch (error) {
      console.error("[SMS Scheduler] Erro ao processar SMS agendados:", error);
    }
  }, 60000); // 1 minuto

  // Executa uma vez imediatamente ao iniciar
  try {
    await processPendingSMS();
  } catch (error) {
    console.error("[SMS Scheduler] Erro inicial ao processar SMS agendados:", error);
  }
}

/**
 * Processa SMS agendados que estão prontos para envio
 */
async function processPendingSMS() {
  const db = await getDb();
  if (!db) {
    console.warn("[SMS Scheduler] Database não disponível");
    return;
  }

  try {
    const now = new Date();
    
    // Busca mensagens agendadas que estão prontas para envio (data/hora já passou)
    // Apenas mensagens WhatsApp que estão pendentes
    const pendingMessages = await db
      .select()
      .from(scheduledMessages)
      .where(
        and(
          eq(scheduledMessages.status, "pending"),
          eq(scheduledMessages.messageType, "whatsapp")
        )
      );
    
    // Filtrar mensagens que estão prontas para envio (data/hora já passou)
    const readyMessages = pendingMessages.filter(m => m.scheduledFor <= now);

    if (readyMessages.length === 0) {
      return; // Nenhuma mensagem para enviar
    }

    console.log(`[SMS Scheduler] Encontradas ${readyMessages.length} mensagens para enviar`);

    // Processa cada mensagem
    for (const message of readyMessages) {
      try {
        console.log(`[SMS Scheduler] Enviando mensagem para usuário ${message.userId}...`);

        // Obter configurações do Twilio
        const config = await db
          .select()
          .from(twilioConfigs)
          .where(eq(twilioConfigs.userId, message.userId))
          .limit(1);

        if (!config || config.length === 0) {
          console.warn(`[SMS Scheduler] Nenhuma configuração Twilio encontrada para usuário ${message.userId}`);
          
          // Atualiza o status para "failed"
          await db
            .update(scheduledMessages)
            .set({
              status: "failed",
              errorMessage: "Nenhuma configuração Twilio encontrada",
            })
            .where(eq(scheduledMessages.id, message.id));
          
          continue;
        }

        // Usar o número de telefone do campo phoneNumber
        const phoneNumber = message.phoneNumber;
        
        if (!phoneNumber) {
          console.warn(`[SMS Scheduler] Nenhum número de telefone encontrado para mensagem ${message.id}`);
          
          // Atualiza o status para "failed"
          await db
            .update(scheduledMessages)
            .set({
              status: "failed",
              errorMessage: "Nenhum número de telefone encontrado",
            })
            .where(eq(scheduledMessages.id, message.id));
          
          continue;
        }

        // Envia o SMS
        const twilioService = await getTwilioService({
          accountSid: config[0].accountSid,
          authToken: config[0].authToken,
          phoneNumber: config[0].phoneNumber,
          isActive: config[0].isActive,
        });

        const result = await twilioService.sendSMS(
          phoneNumber,
          message.body,
          message.userId,
          message.customerId || undefined
        );

        if (result.success) {
          // Atualiza o status para "sent"
          await db
            .update(scheduledMessages)
            .set({
              status: "sent",
              sentAt: new Date(),
              whatsappMessageId: result.sid,
            })
            .where(eq(scheduledMessages.id, message.id));

          console.log(`[SMS Scheduler] ✅ SMS enviado com sucesso para ${phoneNumber}`);
        } else {
          // Incrementa retry count
          const newRetryCount = (message.retryCount || 0) + 1;
          const shouldFail = newRetryCount >= (message.maxRetries || 3);

          await db
            .update(scheduledMessages)
            .set({
              status: shouldFail ? "failed" : "pending",
              retryCount: newRetryCount,
              errorMessage: result.error || "Erro ao enviar SMS",
            })
            .where(eq(scheduledMessages.id, message.id));

          console.log(`[SMS Scheduler] ❌ Erro ao enviar SMS para ${phoneNumber}: ${result.error}`);
        }
      } catch (error) {
        console.error(`[SMS Scheduler] ❌ Erro ao processar mensagem ${message.id}:`, error);

        // Incrementa retry count
        const newRetryCount = (message.retryCount || 0) + 1;
        const shouldFail = newRetryCount >= (message.maxRetries || 3);

        await db
          .update(scheduledMessages)
          .set({
            status: shouldFail ? "failed" : "pending",
            retryCount: newRetryCount,
            errorMessage: error instanceof Error ? error.message : "Erro desconhecido",
          })
          .where(eq(scheduledMessages.id, message.id));
      }
    }
  } catch (error) {
    console.error("[SMS Scheduler] Erro ao processar SMS agendados:", error);
  }
}

/**
 * Função para processar SMS agendados manualmente (útil para testes)
 */
export async function processScheduledSMSNow() {
  console.log("[SMS Scheduler] Processando SMS agendados manualmente...");
  await processPendingSMS();
}
