import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { getDb } from '../db';
import { scheduledMessages, customers } from '../../drizzle/schema';
import { eq, and } from 'drizzle-orm';

export const scheduledMessagesRouter = router({
  /**
   * Agendar uma nova mensagem
   */
  schedule: protectedProcedure
    .input(
      z.object({
        customerId: z.number().describe('ID do cliente'),
        debtId: z.number().optional().describe('ID da cobrança (opcional)'),
        phoneNumber: z.string().describe('Número de telefone'),
        messageType: z.enum(['whatsapp', 'email']).describe('Tipo de mensagem'),
        subject: z.string().optional().describe('Assunto (para emails)'),
        body: z.string().describe('Corpo da mensagem'),
        scheduledFor: z.date().describe('Data/hora para enviar')
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      // Validar que o cliente existe
      const customer = await db
        .select()
        .from(customers)
        .where(eq(customers.id, input.customerId))
        .limit(1);

      if (customer.length === 0) {
        throw new Error('Cliente não encontrado');
      }

      // Criar agendamento
      await db.insert(scheduledMessages).values({
        userId: ctx.user.id,
        customerId: input.customerId,
        debtId: input.debtId,
        phoneNumber: input.phoneNumber,
        messageType: input.messageType,
        subject: input.subject,
        body: input.body,
        scheduledFor: input.scheduledFor,
        status: 'pending'
      });

      // Obter a mensagem recém-criada
      const newMessage = await db
        .select()
        .from(scheduledMessages)
        .where(
          and(
            eq(scheduledMessages.userId, ctx.user.id),
            eq(scheduledMessages.customerId, input.customerId)
          )
        )
        .orderBy(scheduledMessages.createdAt)
        .limit(1);

      return {
        success: true,
        id: newMessage[0]?.id,
        message: 'Mensagem agendada com sucesso'
      };
    }),

  /**
   * Listar mensagens agendadas do usuário
   */
  list: protectedProcedure
    .input(
      z.object({
        status: z.enum(['pending', 'sent', 'failed', 'cancelled']).optional(),
        limit: z.number().default(20),
        offset: z.number().default(0)
      })
    )
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const conditions = [eq(scheduledMessages.userId, ctx.user.id)];
      if (input.status) {
        conditions.push(eq(scheduledMessages.status, input.status));
      }

      const messages = await db
        .select()
        .from(scheduledMessages)
        .where(and(...conditions))
        .limit(input.limit)
        .offset(input.offset)
        .orderBy(scheduledMessages.scheduledFor);

      return messages;
    }),

  /**
   * Obter detalhes de uma mensagem agendada
   */
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const message = await db
        .select()
        .from(scheduledMessages)
        .where(
          and(
            eq(scheduledMessages.id, input.id),
            eq(scheduledMessages.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (message.length === 0) {
        throw new Error('Mensagem não encontrada');
      }

      return message[0];
    }),

  /**
   * Cancelar uma mensagem agendada
   */
  cancel: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      // Verificar que a mensagem pertence ao usuário e ainda está pendente
      const message = await db
        .select()
        .from(scheduledMessages)
        .where(
          and(
            eq(scheduledMessages.id, input.id),
            eq(scheduledMessages.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (message.length === 0) {
        throw new Error('Mensagem não encontrada');
      }

      if (message[0].status !== 'pending') {
        throw new Error('Apenas mensagens pendentes podem ser canceladas');
      }

      // Cancelar mensagem
      await db
        .update(scheduledMessages)
        .set({ status: 'cancelled' })
        .where(eq(scheduledMessages.id, input.id));

      return {
        success: true,
        message: 'Mensagem cancelada com sucesso'
      };
    }),

  /**
   * Editar uma mensagem agendada
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        subject: z.string().optional(),
        body: z.string().optional(),
        scheduledFor: z.date().optional()
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      // Verificar que a mensagem pertence ao usuário e ainda está pendente
      const message = await db
        .select()
        .from(scheduledMessages)
        .where(
          and(
            eq(scheduledMessages.id, input.id),
            eq(scheduledMessages.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (message.length === 0) {
        throw new Error('Mensagem não encontrada');
      }

      if (message[0].status !== 'pending') {
        throw new Error('Apenas mensagens pendentes podem ser editadas');
      }

      // Atualizar mensagem
      const updateData: any = {};
      if (input.subject !== undefined) updateData.subject = input.subject;
      if (input.body !== undefined) updateData.body = input.body;
      if (input.scheduledFor !== undefined) updateData.scheduledFor = input.scheduledFor;

      await db
        .update(scheduledMessages)
        .set(updateData)
        .where(eq(scheduledMessages.id, input.id));

      return {
        success: true,
        message: 'Mensagem atualizada com sucesso'
      };
    }),

  /**
   * Obter estatísticas de mensagens agendadas
   */
  stats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const messages = await db
      .select()
      .from(scheduledMessages)
      .where(eq(scheduledMessages.userId, ctx.user.id));

    const stats = {
      total: messages.length,
      pending: messages.filter((m) => m.status === 'pending').length,
      sent: messages.filter((m) => m.status === 'sent').length,
      failed: messages.filter((m) => m.status === 'failed').length,
      cancelled: messages.filter((m) => m.status === 'cancelled').length
    };

    return stats;
  })
});
