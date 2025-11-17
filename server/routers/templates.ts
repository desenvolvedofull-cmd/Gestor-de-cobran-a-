import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  getMessageTemplatesByUserId,
  getMessageTemplateById,
  updateMessageTemplate,
  getTemplateVariablesByTemplateId,
  createTemplateVariable,
  deleteTemplateVariable,
} from "../db";

export const templatesRouter = router({
  // Listar templates do usuário
  list: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await getMessageTemplatesByUserId(ctx.user.id);
    } catch (error) {
      console.error("[templatesRouter] Erro ao listar templates:", error);
      throw error;
    }
  }),

  // Obter template por ID
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      try {
        const template = await getMessageTemplateById(input.id, ctx.user.id);
        if (!template) {
          throw new Error("Template não encontrado");
        }
        return template;
      } catch (error) {
        console.error("[templatesRouter] Erro ao obter template:", error);
        throw error;
      }
    }),

  // Atualizar template
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        content: z.string().optional(),
        subject: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const { id, ...updateData } = input;

        // Verificar se o template pertence ao usuário
        const template = await getMessageTemplateById(id, ctx.user.id);
        if (!template) {
          throw new Error("Template não encontrado");
        }

        await updateMessageTemplate(id, ctx.user.id, updateData);

        return {
          success: true,
          message: "Template atualizado com sucesso",
        };
      } catch (error) {
        console.error("[templatesRouter] Erro ao atualizar template:", error);
        throw error;
      }
    }),

  // Obter variáveis de um template
  getVariables: protectedProcedure
    .input(z.object({ templateId: z.number() }))
    .query(async ({ ctx, input }) => {
      try {
        // Verificar se o template pertence ao usuário
        const template = await getMessageTemplateById(input.templateId, ctx.user.id);
        if (!template) {
          throw new Error("Template não encontrado");
        }

        return await getTemplateVariablesByTemplateId(input.templateId);
      } catch (error) {
        console.error("[templatesRouter] Erro ao obter variáveis:", error);
        throw error;
      }
    }),

  // Criar variável de template
  createVariable: protectedProcedure
    .input(
      z.object({
        messageTemplateId: z.number(),
        variableName: z.string().min(1, "Nome é obrigatório"),
        variableKey: z.string().min(1, "Chave é obrigatória"),
        description: z.string().optional(),
        dataType: z.enum(["string", "number", "date", "currency"]).default("string"),
        defaultValue: z.string().optional(),
        isRequired: z.boolean().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Verificar se o template pertence ao usuário
        const template = await getMessageTemplateById(input.messageTemplateId, ctx.user.id);
        if (!template) {
          throw new Error("Template não encontrado");
        }

        await createTemplateVariable(input);

        return {
          success: true,
          message: "Variável criada com sucesso",
        };
      } catch (error) {
        console.error("[templatesRouter] Erro ao criar variável:", error);
        throw error;
      }
    }),

  // Deletar variável de template
  deleteVariable: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await deleteTemplateVariable(input.id);

        return {
          success: true,
          message: "Variável deletada com sucesso",
        };
      } catch (error) {
        console.error("[templatesRouter] Erro ao deletar variável:", error);
        throw error;
      }
    }),
});
