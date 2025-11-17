import twilio from 'twilio';
import { ENV } from './env';
import type { MessageListInstanceCreateOptions } from 'twilio/lib/rest/api/v2010/account/message';

// Inicializar cliente Twilio
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID || '',
  process.env.TWILIO_AUTH_TOKEN || ''
);

export interface WhatsAppMessage {
  to: string; // Número do telefone no formato +55XXXXX
  body: string;
  mediaUrl?: string;
}

/**
 * Enviar mensagem via WhatsApp usando Twilio
 * @param message Objeto com 'to', 'body' e opcionalmente 'mediaUrl'
 * @returns Promise com resultado do envio
 */
export async function sendWhatsAppMessage(message: WhatsAppMessage) {
  try {
    // Validar se as credenciais Twilio estão configuradas
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      console.warn('[WhatsApp] Credenciais Twilio não configuradas');
      return {
        success: false,
        error: 'Credenciais Twilio não configuradas',
        messageId: null
      };
    }

    // Validar número de telefone
    if (!message.to.startsWith('+')) {
      throw new Error('Número deve estar no formato +55XXXXX');
    }

    // Enviar mensagem
    const result = await twilioClient.messages.create({
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER || ''}`,
      to: `whatsapp:${message.to}`,
      body: message.body,
      ...(message.mediaUrl && { mediaUrl: [message.mediaUrl] })
    });

    console.log(`[WhatsApp] Mensagem enviada: ${result.sid}`);

    return {
      success: true,
      messageId: result.sid,
      status: result.status,
      error: null
    };
  } catch (error) {
    console.error('[WhatsApp] Erro ao enviar mensagem:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
      messageId: null
    };
  }
}

/**
 * Enviar mensagem de cobrança automática
 * @param phone Número do telefone do cliente
 * @param clientName Nome do cliente
 * @param amount Valor da cobrança
 * @param dueDate Data de vencimento
 * @param paymentLink Link para pagamento (opcional)
 */
export async function sendChargeMessage(
  phone: string,
  clientName: string,
  amount: number,
  dueDate: string,
  paymentLink?: string
) {
  const formattedAmount = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(amount);

  let body = `Olá ${clientName}! 👋\n\n`;
  body += `Você tem uma cobrança pendente:\n`;
  body += `💰 Valor: ${formattedAmount}\n`;
  body += `📅 Vencimento: ${dueDate}\n\n`;

  if (paymentLink) {
    body += `🔗 Clique aqui para pagar: ${paymentLink}\n\n`;
  }

  body += `Dúvidas? Responda esta mensagem.\n`;
  body += `Obrigado! 🙏`;

  return sendWhatsAppMessage({
    to: phone,
    body
  });
}

/**
 * Enviar mensagem de confirmação de pagamento
 * @param phone Número do telefone do cliente
 * @param clientName Nome do cliente
 * @param amount Valor pago
 */
export async function sendPaymentConfirmation(
  phone: string,
  clientName: string,
  amount: number
) {
  const formattedAmount = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(amount);

  const body = `Olá ${clientName}! ✅\n\n`;
  const body2 = `Recebemos seu pagamento de ${formattedAmount}.\n`;
  const body3 = `Muito obrigado! 🙏\n\n`;
  const body4 = `Seu recibo foi enviado por email.`;

  return sendWhatsAppMessage({
    to: phone,
    body: body + body2 + body3 + body4
  });
}

/**
 * Enviar mensagem de cobrança atrasada
 * @param phone Número do telefone do cliente
 * @param clientName Nome do cliente
 * @param amount Valor da cobrança
 * @param daysOverdue Dias em atraso
 * @param paymentLink Link para pagamento (opcional)
 */
export async function sendOverdueMessage(
  phone: string,
  clientName: string,
  amount: number,
  daysOverdue: number,
  paymentLink?: string
) {
  const formattedAmount = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(amount);

  let body = `Olá ${clientName}! ⚠️\n\n`;
  body += `Sua cobrança está ${daysOverdue} dias em atraso:\n`;
  body += `💰 Valor: ${formattedAmount}\n\n`;

  if (paymentLink) {
    body += `🔗 Clique aqui para pagar agora: ${paymentLink}\n\n`;
  }

  body += `Por favor, regularize sua situação o quanto antes.\n`;
  body += `Dúvidas? Responda esta mensagem.`;

  return sendWhatsAppMessage({
    to: phone,
    body
  });
}

/**
 * Enviar mensagem customizada
 * @param phone Número do telefone
 * @param message Mensagem customizada
 */
export async function sendCustomMessage(phone: string, message: string) {
  return sendWhatsAppMessage({
    to: phone,
    body: message
  });
}

/**
 * Validar número de telefone
 * @param phone Número de telefone
 * @returns true se válido, false caso contrário
 */
export function isValidPhoneNumber(phone: string): boolean {
  // Validar formato: +55XXXXX ou similar
  const phoneRegex = /^\+\d{1,15}$/;
  return phoneRegex.test(phone);
}

/**
 * Formatar número de telefone para padrão internacional
 * @param phone Número de telefone (pode estar em vários formatos)
 * @returns Número formatado no padrão +55XXXXX
 */
export function formatPhoneNumber(phone: string): string {
  // Remover caracteres especiais
  let cleaned = phone.replace(/\D/g, '');

  // Se não tem código de país, adicionar Brasil (55)
  if (!cleaned.startsWith('55')) {
    cleaned = '55' + cleaned;
  }

  return '+' + cleaned;
}
