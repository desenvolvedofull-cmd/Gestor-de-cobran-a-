import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { smsTemplates } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const smsTemplatesRouter = router({
  // Obter todos os templates SMS do usuário
  getAll: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    return await db
      .select()
      .from(smsTemplates)
      .where(eq(smsTemplates.userId, ctx.user.id))
      .orderBy(smsTemplates.createdAt);
  }),

  // Obter um template SMS específico
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const template = await db
        .select()
        .from(smsTemplates)
        .where(
          and(
            eq(smsTemplates.id, input.id),
            eq(smsTemplates.userId, ctx.user.id)
          )
        )
        .limit(1);

      return template[0] || null;
    }),

  // Criar novo template SMS
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "Nome é obrigatório"),
        description: z.string().optional(),
        content: z.string().min(1, "Conteúdo é obrigatório"),
        templateType: z.enum([
          "first_notification",
          "second_notification",
          "expiration_warning",
          "payment_confirmation",
          "custom",
        ]),
        variables: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.insert(smsTemplates).values({
        userId: ctx.user.id,
        name: input.name,
        description: input.description,
        content: input.content,
        templateType: input.templateType,
        variables: input.variables,
        isActive: true,
      });

      // Obter o template recém-criado
      const newTemplate = await db
        .select()
        .from(smsTemplates)
        .where(
          and(
            eq(smsTemplates.userId, ctx.user.id),
            eq(smsTemplates.name, input.name)
          )
        )
        .orderBy(smsTemplates.createdAt)
        .limit(1);

      return newTemplate[0] || { ...input, userId: ctx.user.id };
    }),

  // Atualizar template SMS
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        content: z.string().optional(),
        templateType: z
          .enum([
            "first_notification",
            "second_notification",
            "expiration_warning",
            "payment_confirmation",
            "custom",
          ])
          .optional(),
        variables: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Verificar se o template pertence ao usuário
      const template = await db
        .select()
        .from(smsTemplates)
        .where(
          and(
            eq(smsTemplates.id, input.id),
            eq(smsTemplates.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (!template[0]) {
        throw new Error("Template não encontrado");
      }

      const updateData: Record<string, any> = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.content !== undefined) updateData.content = input.content;
      if (input.templateType !== undefined) updateData.templateType = input.templateType;
      if (input.variables !== undefined) updateData.variables = input.variables;
      if (input.isActive !== undefined) updateData.isActive = input.isActive;

      await db
        .update(smsTemplates)
        .set(updateData)
        .where(eq(smsTemplates.id, input.id));

      return { success: true };
    }),

  // Deletar template SMS
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Verificar se o template pertence ao usuário
      const template = await db
        .select()
        .from(smsTemplates)
        .where(
          and(
            eq(smsTemplates.id, input.id),
            eq(smsTemplates.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (!template[0]) {
        throw new Error("Template não encontrado");
      }

      await db.delete(smsTemplates).where(eq(smsTemplates.id, input.id));

      return { success: true };
    }),

  // Obter templates por tipo
  getByType: protectedProcedure
    .input(
      z.object({
        templateType: z.enum([
          "first_notification",
          "second_notification",
          "expiration_warning",
          "payment_confirmation",
          "custom",
        ]),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      return await db
        .select()
        .from(smsTemplates)
        .where(
          and(
            eq(smsTemplates.userId, ctx.user.id),
            eq(smsTemplates.templateType, input.templateType),
            eq(smsTemplates.isActive, true)
          )
        )
        .orderBy(smsTemplates.name);
    }),
});
