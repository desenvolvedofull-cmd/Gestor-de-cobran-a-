import * as db from "../db";
import { getDb } from "../db";
import { eq } from "drizzle-orm";
import { users } from "../../drizzle/schema";

/**
 * Processador de notificações de atraso
 * Executa a cada hora para verificar dívidas em atraso e criar notificações
 */
export async function processDelayedNotifications() {
  console.log("[DelayedNotifications] Iniciando processamento de notificações de atraso");

  try {
    const dbInstance = await getDb();
    if (!dbInstance) {
      console.warn("[DelayedNotifications] Database not available");
      return;
    }

    // Obter todos os usuários
    const allUsers = await dbInstance.select().from(users);

    for (const user of allUsers) {
      try {
        // Obter configuração de notificações do usuário
        const config = await db.getDelayedNotificationConfig(user.id);

        // Se notificações estão desativadas, pular
        if (!config || !config.isEnabled) {
          continue;
        }

        // Obter dívidas em atraso
        const overdueDebts = await db.getDebtsOverdue(user.id, config.delayDays);

        for (const item of overdueDebts) {
          const debt = item.debt;
          const customer = item.customer;

          // Verificar se já existe notificação recente para esta dívida
          const lastNotification = await db.getLastNotificationForDebt(debt.id);

          // Se existe notificação pendente ou lida nos últimos 24 horas, pular
          if (lastNotification) {
            const hoursSinceLastNotification =
              (new Date().getTime() - new Date(lastNotification.createdAt).getTime()) / (1000 * 60 * 60);

            if (
              hoursSinceLastNotification < 24 &&
              (lastNotification.notificationStatus === "pending" ||
                lastNotification.notificationStatus === "read")
            ) {
              continue;
            }
          }

          // Calcular dias em atraso
          const daysOverdue = Math.floor(
            (new Date().getTime() - new Date(debt.dueDate).getTime()) / (1000 * 60 * 60 * 24)
          );

          // Criar notificação
          const title = `Cliente em Atraso: ${customer.name}`;
          const message = `${customer.name} está com uma dívida de R$ ${(debt.amount / 100).toFixed(
            2
          )} em atraso há ${daysOverdue} dias (vencimento: ${new Date(debt.dueDate).toLocaleDateString(
            "pt-BR"
          )})`;

          await db.createDelayedNotification({
            userId: user.id,
            debtId: debt.id,
            customerId: customer.id,
            daysOverdue,
            notificationStatus: "pending",
            notificationType: config.notificationType,
            title,
            message,
            debtAmount: debt.amount,
            customerName: customer.name,
            customerPhone: customer.whatsappPhone,
            dueDate: debt.dueDate,
          });

          console.log(
            `[DelayedNotifications] Notificação criada para usuário ${user.id}, dívida ${debt.id}`
          );
        }
      } catch (error) {
        console.error(`[DelayedNotifications] Erro ao processar usuário ${user.id}:`, error);
      }
    }

    console.log("[DelayedNotifications] Processamento concluído");
  } catch (error) {
    console.error("[DelayedNotifications] Erro geral no processamento:", error);
  }
}

/**
 * Inicia o processador de notificações que executa a cada hora
 */
export function startDelayedNotificationsProcessor() {
  console.log("[DelayedNotifications] Iniciando processador de notificações de atraso");

  // Executar imediatamente
  processDelayedNotifications();

  // Executar a cada 1 hora (3600000 ms)
  setInterval(() => {
    processDelayedNotifications();
  }, 3600000);
}
