import { getDb } from '../db';
import { debts, customers, automationRules, automationExecutions, scheduledMessages } from '../../drizzle/schema';
import { eq, and, lte, gte } from 'drizzle-orm';
import {
  getActiveAutomationRules,
  createAutomationExecution,
  updateAutomationExecution,
  createScheduledMessage,
  getDebtById,
  getCustomerById,
} from '../db';

/**
 * Processar automações recorrentes
 * Verifica regras ativas e cria agendamentos de mensagens
 */
export async function processAutomations() {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[AutomationProcessor] Database not available');
      return;
    }

    // Buscar todas as regras ativas
    const rules = await getActiveAutomationRules();
    console.log(`[AutomationProcessor] Processando ${rules.length} regras de automação`);

    for (const rule of rules) {
      try {
        await processAutomationRule(db, rule);
      } catch (error) {
        console.error(`[AutomationProcessor] Erro ao processar regra ${rule.id}:`, error);
      }
    }
  } catch (error) {
    console.error('[AutomationProcessor] Erro ao processar automações:', error);
  }
}

/**
 * Processar uma regra de automação específica
 */
async function processAutomationRule(db: any, rule: any) {
  const now = new Date();
  let debtsToProcess: any[] = [];

  // Buscar dívidas baseado no tipo de gatilho
  switch (rule.triggerType) {
    case 'days_before_due':
      // Dívidas que vencem em X dias
      const beforeDueDate = new Date(now.getTime() + (rule.triggerDays || 0) * 24 * 60 * 60 * 1000);
      const afterDueDate = new Date(beforeDueDate.getTime() - 24 * 60 * 60 * 1000);
      debtsToProcess = await db
        .select()
        .from(debts)
        .where(
          and(
            eq(debts.userId, rule.userId),
            gte(debts.dueDate, afterDueDate),
            lte(debts.dueDate, beforeDueDate),
            eq(debts.status, 'open')
          )
        );
      break;

    case 'days_after_due':
      // Dívidas que estão atrasadas há X dias
      const afterDueDate2 = new Date(now.getTime() - (rule.triggerDays || 0) * 24 * 60 * 60 * 1000);
      debtsToProcess = await db
        .select()
        .from(debts)
        .where(
          and(
            eq(debts.userId, rule.userId),
            lte(debts.dueDate, afterDueDate2),
            eq(debts.status, 'overdue')
          )
        );
      break;

    case 'on_payment':
      // Dívidas que foram pagas recentemente
      const recentPaymentDate = new Date(now.getTime() - 1 * 60 * 60 * 1000); // Última 1 hora
      debtsToProcess = await db
        .select()
        .from(debts)
        .where(
          and(
            eq(debts.userId, rule.userId),
            eq(debts.status, 'paid'),
            gte(debts.paymentDate, recentPaymentDate)
          )
        );
      break;

    case 'on_customer_created':
      // Clientes criados recentemente
      const recentCustomerDate = new Date(now.getTime() - 1 * 60 * 60 * 1000); // Última 1 hora
      const newCustomers = await db
        .select()
        .from(customers)
        .where(
          and(
            eq(customers.userId, rule.userId),
            gte(customers.createdAt, recentCustomerDate)
          )
        );

      // Para cada cliente novo, buscar suas dívidas
      for (const customer of newCustomers) {
        const customerDebts = await db
          .select()
          .from(debts)
          .where(eq(debts.customerId, customer.id));
        debtsToProcess.push(...customerDebts);
      }
      break;

    case 'on_debt_created':
      // Dívidas criadas recentemente
      const recentDebtDate = new Date(now.getTime() - 1 * 60 * 60 * 1000); // Última 1 hora
      debtsToProcess = await db
        .select()
        .from(debts)
        .where(
          and(
            eq(debts.userId, rule.userId),
            gte(debts.createdAt, recentDebtDate)
          )
        );
      break;
  }

  console.log(`[AutomationProcessor] Regra ${rule.id} encontrou ${debtsToProcess.length} dívidas para processar`);

  // Processar cada dívida
  for (const debt of debtsToProcess) {
    try {
      // Verificar se já existe execução para esta regra e dívida
      const existingExecution = await db
        .select()
        .from(automationExecutions)
        .where(
          and(
            eq(automationExecutions.automationRuleId, rule.id),
            eq(automationExecutions.debtId, debt.id)
          )
        )
        .limit(1);

      if (existingExecution.length > 0 && existingExecution[0].status === 'executed') {
        console.log(`[AutomationProcessor] Regra ${rule.id} já foi executada para dívida ${debt.id}`);
        continue; // Pular se já foi executada
      }

      // Criar agendamento de mensagem
      await createScheduledMessage({
        userId: rule.userId,
        debtId: debt.id,
        customerId: debt.customerId,
        messageTemplateId: rule.messageTemplateId,
        messageType: rule.messageType === 'both' ? 'whatsapp' : rule.messageType,
        subject: '',
        body: '', // Será preenchido com o template
        scheduledFor: now,
        status: 'pending',
        maxRetries: rule.maxRetries,
      });

      // Obter a mensagem recém-criada
      const messages = await getScheduledMessagesByUserId(rule.userId);
      const lastMessage = messages[messages.length - 1];
      const scheduledMessageId = lastMessage?.id || 0;

      // Criar execução de automação
      const execution = await createAutomationExecution({
        automationRuleId: rule.id,
        debtId: debt.id,
        customerId: debt.customerId,
        scheduledMessageId: scheduledMessageId,
        status: 'executed',
      });

      console.log(`[AutomationProcessor] Agendamento criado para regra ${rule.id}, dívida ${debt.id}`);
    } catch (error) {
      console.error(`[AutomationProcessor] Erro ao processar dívida ${debt.id}:`, error);
      // Criar execução com status de erro
      await createAutomationExecution({
        automationRuleId: rule.id,
        debtId: debt.id,
        customerId: debt.customerId,
        status: 'failed',
        errorMessage: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }
}

/**
 * Iniciar processador de automações
 * Executa a cada 5 minutos
 */
export function startAutomationProcessor() {
  console.log('[AutomationProcessor] Iniciando processador de automações recorrentes');

  // Processar automações a cada 5 minutos
  setInterval(() => {
    processAutomations();
  }, 5 * 60 * 1000); // 5 minutos
}
