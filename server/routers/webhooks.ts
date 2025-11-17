import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createWebhookConfig,
  getWebhookConfigsByUserId,
  getWebhookConfigById,
  updateWebhookConfig,
  deleteWebhookConfig,
  getWebhookLogsByConfigId,
} from "../db";

export const webhooksRouter = router({
  // Criar nova configuração de webhook
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "Nome é obrigatório"),
        url: z.string().url("URL inválida"),
        secret: z.string().min(10, "Secret deve ter pelo menos 10 caracteres"),
        eventTypes: z.array(z.enum(["payment", "due_date", "customer_created", "debt_created"])),
        isActive: z.boolean().default(true),
        retryCount: z.number().int().min(0).max(10).default(3),
        retryDelay: z.number().int().min(60).max(3600).default(300),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        await createWebhookConfig({
          userId: ctx.user.id,
          name: input.name,
          url: input.url,
          secret: input.secret,
          eventTypes: JSON.stringify(input.eventTypes),
          isActive: input.isActive,
          retryCount: input.retryCount,
          retryDelay: input.retryDelay,
        });

        return {
          success: true,
          message: "Webhook criado com sucesso",
        };
      } catch (error) {
        console.error("[webhooksRouter] Erro ao criar webhook:", error);
        throw error;
      }
    }),

  // Listar webhooks do usuário
  list: protectedProcedure.query(async ({ ctx }) => {
    try {
      const webhooks = await getWebhookConfigsByUserId(ctx.user.id);
      return webhooks.map((w) => ({
        ...w,
        eventTypes: JSON.parse(w.eventTypes),
      }));
    } catch (error) {
      console.error("[webhooksRouter] Erro ao listar webhooks:", error);
      throw error;
    }
  }),

  // Obter detalhes de um webhook
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      try {
        const webhooks = await getWebhookConfigById(input.id, ctx.user.id);
        if (webhooks.length === 0) {
          throw new Error("Webhook não encontrado");
        }
        const webhook = webhooks[0];
        return {
          ...webhook,
          eventTypes: JSON.parse(webhook.eventTypes),
        };
      } catch (error) {
        console.error("[webhooksRouter] Erro ao obter webhook:", error);
        throw error;
      }
    }),

  // Atualizar webhook
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        url: z.string().url().optional(),
        secret: z.string().optional(),
        eventTypes: z.array(z.enum(["payment", "due_date", "customer_created", "debt_created"])).optional(),
        isActive: z.boolean().optional(),
        retryCount: z.number().int().min(0).max(10).optional(),
        retryDelay: z.number().int().min(60).max(3600).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const { id, ...updateData } = input;
        
        // Verificar se o webhook pertence ao usuário
        const webhooks = await getWebhookConfigById(id, ctx.user.id);
        if (webhooks.length === 0) {
          throw new Error("Webhook não encontrado");
        }

        const dataToUpdate: any = {};
        if (updateData.name) dataToUpdate.name = updateData.name;
        if (updateData.url) dataToUpdate.url = updateData.url;
        if (updateData.secret) dataToUpdate.secret = updateData.secret;
        if (updateData.eventTypes) dataToUpdate.eventTypes = JSON.stringify(updateData.eventTypes);
        if (updateData.isActive !== undefined) dataToUpdate.isActive = updateData.isActive;
        if (updateData.retryCount !== undefined) dataToUpdate.retryCount = updateData.retryCount;
        if (updateData.retryDelay !== undefined) dataToUpdate.retryDelay = updateData.retryDelay;

        await updateWebhookConfig(id, dataToUpdate);
        
        return {
          success: true,
          message: "Webhook atualizado com sucesso",
        };
      } catch (error) {
        console.error("[webhooksRouter] Erro ao atualizar webhook:", error);
        throw error;
      }
    }),

  // Deletar webhook
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Verificar se o webhook pertence ao usuário
        const webhooks = await getWebhookConfigById(input.id, ctx.user.id);
        if (webhooks.length === 0) {
          throw new Error("Webhook não encontrado");
        }

        await deleteWebhookConfig(input.id);
        
        return {
          success: true,
          message: "Webhook deletado com sucesso",
        };
      } catch (error) {
        console.error("[webhooksRouter] Erro ao deletar webhook:", error);
        throw error;
      }
    }),

  // Obter logs de um webhook
  getLogs: protectedProcedure
    .input(z.object({ webhookId: z.number() }))
    .query(async ({ ctx, input }) => {
      try {
        // Verificar se o webhook pertence ao usuário
        const webhooks = await getWebhookConfigById(input.webhookId, ctx.user.id);
        if (webhooks.length === 0) {
          throw new Error("Webhook não encontrado");
        }

        const logs = await getWebhookLogsByConfigId(input.webhookId);
        return logs.map((log) => ({
          ...log,
          payload: JSON.parse(log.payload),
          responseBody: log.responseBody ? JSON.parse(log.responseBody) : null,
        }));
      } catch (error) {
        console.error("[webhooksRouter] Erro ao obter logs:", error);
        throw error;
      }
    }),
});
