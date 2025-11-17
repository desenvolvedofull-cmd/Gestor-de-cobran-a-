import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  getTwilioConfig,
  upsertTwilioConfig,
  updateTwilioConfigStatus,
  deleteTwilioConfig,
  getSMSMessagesByUserId,
  createScheduledMessage,
  getScheduledMessagesByUserId,
  updateScheduledMessage,
} from "../db";
import { getTwilioService } from "../services/twilioService";

export const twilioRouter = router({
  getConfig: protectedProcedure.query(async ({ ctx }) => {
    return await getTwilioConfig(ctx.user.id);
  }),

  saveConfig: protectedProcedure
    .input(
      z.object({
        accountSid: z.string().min(1, "Account SID é obrigatório"),
        authToken: z.string().min(1, "Auth Token é obrigatório"),
        phoneNumber: z.string().min(1, "Número de telefone é obrigatório"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await upsertTwilioConfig(ctx.user.id, {
        accountSid: input.accountSid,
        authToken: input.authToken,
        phoneNumber: input.phoneNumber,
        isActive: false,
        isVerified: false,
      });
      return { success: true };
    }),

  updateStatus: protectedProcedure
    .input(z.object({ isActive: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      await updateTwilioConfigStatus(ctx.user.id, input.isActive);
      return { success: true };
    }),

  deleteConfig: protectedProcedure.mutation(async ({ ctx }) => {
    await deleteTwilioConfig(ctx.user.id);
    return { success: true };
  }),

  testConnection: protectedProcedure.mutation(async ({ ctx }) => {
    const config = await getTwilioConfig(ctx.user.id);
    if (!config) {
      return { success: false, error: "Credenciais do Twilio não configuradas" };
    }

    try {
      if (!config.accountSid || !config.authToken || !config.phoneNumber) {
        return { success: false, error: "Credenciais incompletas" };
      }

      await updateTwilioConfigStatus(ctx.user.id, true);

      return { success: true, message: "Conexão com Twilio estabelecida com sucesso!" };
    } catch (error) {
      return { success: false, error: "Falha ao conectar com Twilio" };
    }
  }),

  sendSMS: protectedProcedure
    .input(
      z.object({
        phoneNumber: z.string().min(1, "Número de telefone é obrigatório"),
        message: z.string().min(1, "Mensagem é obrigatória"),
        customerId: z.number().optional(),
        debtId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const config = await getTwilioConfig(ctx.user.id);
      if (!config || !config.isActive) {
        return { success: false, error: "Twilio não está configurado ou ativado" };
      }

      try {
        const service = await getTwilioService();
        await service.initialize({
          accountSid: config.accountSid,
          authToken: config.authToken,
          phoneNumber: config.phoneNumber,
          isActive: config.isActive,
        });

        const result = await service.sendSMS(
          input.phoneNumber,
          input.message,
          ctx.user.id,
          input.customerId,
          input.debtId
        );

        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Erro ao enviar SMS";
        return { success: false, error: errorMessage };
      }
    }),

  getSMSHistory: protectedProcedure.query(async ({ ctx }) => {
    try {
      const messages = await getSMSMessagesByUserId(ctx.user.id);
      return messages || [];
    } catch (error) {
      return [];
    }
  }),

  getSMSStats: protectedProcedure.query(async ({ ctx }) => {
    try {
      const messages = await getSMSMessagesByUserId(ctx.user.id);
      if (!messages || messages.length === 0) {
        return {
          total: 0,
          sent: 0,
          failed: 0,
          pending: 0,
          successRate: 0,
        };
      }

      const total = messages.length;
      const sent = messages.filter((m) => m.status === "sent").length;
      const failed = messages.filter((m) => m.status === "failed").length;
      const pending = messages.filter((m) => m.status === "pending").length;

      return {
        total,
        sent,
        failed,
        pending,
        successRate: total > 0 ? Math.round((sent / total) * 100) : 0,
      };
    } catch (error) {
      return {
        total: 0,
        sent: 0,
        failed: 0,
        pending: 0,
        successRate: 0,
      };
    }
  }),

  // ============ AGENDAMENTO DE SMS ============

  scheduleMessage: protectedProcedure
    .input(
      z.object({
        phoneNumber: z.string().min(1, "Número de telefone é obrigatório"),
        message: z.string().min(1, "Mensagem é obrigatória"),
        scheduledFor: z.date().refine(
          (date) => date > new Date(),
          "Data de agendamento deve ser no futuro"
        ),
        customerId: z.number().optional(),
        debtId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const config = await getTwilioConfig(ctx.user.id);
        if (!config || !config.isActive) {
          return { success: false, error: "Twilio não está configurado ou ativado" };
        }

        await createScheduledMessage({
          userId: ctx.user.id,
          customerId: input.customerId || 0,
          debtId: input.debtId,
          phoneNumber: input.phoneNumber,
          messageType: "whatsapp",
          subject: "SMS Agendado",
          body: input.message,
          scheduledFor: input.scheduledFor,
          status: "pending",
        });

        return { success: true, message: "Mensagem agendada com sucesso!" };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Erro ao agendar mensagem";
        return { success: false, error: errorMessage };
      }
    }),

  getScheduledMessages: protectedProcedure.query(async ({ ctx }) => {
    try {
      const messages = await getScheduledMessagesByUserId(ctx.user.id);
      return messages || [];
    } catch (error) {
      return [];
    }
  }),

  cancelScheduledMessage: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await updateScheduledMessage(input.id, {
          status: "cancelled",
        });
        return { success: true, message: "Mensagem cancelada com sucesso!" };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Erro ao cancelar mensagem";
        return { success: false, error: errorMessage };
      }
    }),

  updateScheduledMessage: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        phoneNumber: z.string().optional(),
        message: z.string().optional(),
        scheduledFor: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const updateData: any = {};
        if (input.phoneNumber) updateData.phoneNumber = input.phoneNumber;
        if (input.message) updateData.body = input.message;
        if (input.scheduledFor) updateData.scheduledFor = input.scheduledFor;

        await updateScheduledMessage(input.id, updateData);
        return { success: true, message: "Mensagem atualizada com sucesso!" };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Erro ao atualizar mensagem";
        return { success: false, error: errorMessage };
      }
    }),
});
