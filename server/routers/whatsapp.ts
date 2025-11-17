import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { TRPCError } from '@trpc/server';
import { getDb } from '../db';
import { whatsappConfigs, whatsappMessages } from '../../drizzle/schema';
import { eq, desc } from 'drizzle-orm';
import {
  sendChargeMessage,
  sendPaymentConfirmation,
  sendOverdueMessage,
  sendCustomMessage,
  formatPhoneNumber,
  isValidPhoneNumber
} from '../_core/whatsapp';

export const whatsappRouter = router({
  /**
   * Enviar mensagem de cobrança
   */
  sendChargeMessage: protectedProcedure
    .input(
      z.object({
        phone: z.string().describe('Número de telefone do cliente'),
        clientName: z.string().describe('Nome do cliente'),
        amount: z.number().positive().describe('Valor da cobrança'),
        dueDate: z.string().describe('Data de vencimento'),
        paymentLink: z.string().optional().describe('Link para pagamento')
      })
    )
    .mutation(async ({ input }) => {
      // Validar e formatar número
      const formattedPhone = formatPhoneNumber(input.phone);
      if (!isValidPhoneNumber(formattedPhone)) {
        throw new Error('Número de telefone inválido');
      }

      const result = await sendChargeMessage(
        formattedPhone,
        input.clientName,
        input.amount,
        input.dueDate,
        input.paymentLink
      );

      return result;
    }),

  /**
   * Enviar confirmação de pagamento
   */
  sendPaymentConfirmation: protectedProcedure
    .input(
      z.object({
        phone: z.string().describe('Número de telefone do cliente'),
        clientName: z.string().describe('Nome do cliente'),
        amount: z.number().positive().describe('Valor pago')
      })
    )
    .mutation(async ({ input }) => {
      const formattedPhone = formatPhoneNumber(input.phone);
      if (!isValidPhoneNumber(formattedPhone)) {
        throw new Error('Número de telefone inválido');
      }

      const result = await sendPaymentConfirmation(
        formattedPhone,
        input.clientName,
        input.amount
      );

      return result;
    }),

  /**
   * Enviar mensagem de cobrança atrasada
   */
  sendOverdueMessage: protectedProcedure
    .input(
      z.object({
        phone: z.string().describe('Número de telefone do cliente'),
        clientName: z.string().describe('Nome do cliente'),
        amount: z.number().positive().describe('Valor da cobrança'),
        daysOverdue: z.number().int().positive().describe('Dias em atraso'),
        paymentLink: z.string().optional().describe('Link para pagamento')
      })
    )
    .mutation(async ({ input }) => {
      const formattedPhone = formatPhoneNumber(input.phone);
      if (!isValidPhoneNumber(formattedPhone)) {
        throw new Error('Número de telefone inválido');
      }

      const result = await sendOverdueMessage(
        formattedPhone,
        input.clientName,
        input.amount,
        input.daysOverdue,
        input.paymentLink
      );

      return result;
    }),

  /**
   * Enviar mensagem customizada
   */
  sendCustomMessage: protectedProcedure
    .input(
      z.object({
        phone: z.string().describe('Número de telefone'),
        message: z.string().describe('Mensagem a enviar')
      })
    )
    .mutation(async ({ input }) => {
      const formattedPhone = formatPhoneNumber(input.phone);
      if (!isValidPhoneNumber(formattedPhone)) {
        throw new Error('Número de telefone inválido');
      }

      const result = await sendCustomMessage(formattedPhone, input.message);

      return result;
    })
});

