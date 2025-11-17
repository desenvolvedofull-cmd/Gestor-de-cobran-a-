import nodemailer from 'nodemailer';

// Configurar transportador de email
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASSWORD || ''
  }
});

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  cc?: string;
  bcc?: string;
}

/**
 * Enviar email
 */
export async function sendEmail(options: EmailOptions) {
  try {
    // Validar se as credenciais SMTP estão configuradas
    if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
      console.warn('[Email] Credenciais SMTP não configuradas');
      return {
        success: false,
        error: 'Credenciais SMTP não configuradas',
        messageId: null
      };
    }

    const result = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@gestorcobranca.com',
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
      cc: options.cc,
      bcc: options.bcc
    });

    console.log(`[Email] Email enviado: ${result.messageId}`);

    return {
      success: true,
      messageId: result.messageId,
      error: null
    };
  } catch (error) {
    console.error('[Email] Erro ao enviar email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
      messageId: null
    };
  }
}

/**
 * Email de cobrança
 */
export async function sendChargeEmail(
  email: string,
  clientName: string,
  amount: number,
  dueDate: string,
  paymentLink?: string
) {
  const formattedAmount = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(amount);

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Olá ${clientName}!</h2>
      
      <p style="color: #666;">Você tem uma cobrança pendente:</p>
      
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 10px 0;"><strong>Valor:</strong> ${formattedAmount}</p>
        <p style="margin: 10px 0;"><strong>Vencimento:</strong> ${dueDate}</p>
      </div>
      
      ${paymentLink ? `
        <div style="text-align: center; margin: 30px 0;">
          <a href="${paymentLink}" style="background-color: #0ea5e9; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Clique aqui para pagar
          </a>
        </div>
      ` : ''}
      
      <p style="color: #666; margin-top: 30px;">Dúvidas? Responda este email.</p>
      
      <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
        Gestor de Cobranças WhatsApp<br/>
        Este é um email automático, não responda diretamente.
      </p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: `Cobrança pendente - ${formattedAmount}`,
    html
  });
}

/**
 * Email de confirmação de pagamento
 */
export async function sendPaymentConfirmationEmail(
  email: string,
  clientName: string,
  amount: number,
  paymentDate: string,
  receiptUrl?: string
) {
  const formattedAmount = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(amount);

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #10b981;">✓ Pagamento Recebido!</h2>
      
      <p style="color: #666;">Olá ${clientName},</p>
      
      <p style="color: #666;">Recebemos seu pagamento com sucesso:</p>
      
      <div style="background-color: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
        <p style="margin: 10px 0;"><strong>Valor pago:</strong> ${formattedAmount}</p>
        <p style="margin: 10px 0;"><strong>Data do pagamento:</strong> ${paymentDate}</p>
      </div>
      
      ${receiptUrl ? `
        <div style="text-align: center; margin: 30px 0;">
          <a href="${receiptUrl}" style="background-color: #0ea5e9; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Baixar Recibo
          </a>
        </div>
      ` : ''}
      
      <p style="color: #666; margin-top: 30px;">Muito obrigado! 🙏</p>
      
      <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
        Gestor de Cobranças WhatsApp<br/>
        Este é um email automático, não responda diretamente.
      </p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: `Confirmação de pagamento - ${formattedAmount}`,
    html
  });
}

/**
 * Email de cobrança atrasada
 */
export async function sendOverdueEmail(
  email: string,
  clientName: string,
  amount: number,
  daysOverdue: number,
  paymentLink?: string
) {
  const formattedAmount = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(amount);

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #ef4444;">⚠️ Cobrança em Atraso</h2>
      
      <p style="color: #666;">Olá ${clientName},</p>
      
      <p style="color: #666;">Sua cobrança está <strong>${daysOverdue} dias em atraso</strong>:</p>
      
      <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
        <p style="margin: 10px 0;"><strong>Valor:</strong> ${formattedAmount}</p>
        <p style="margin: 10px 0;"><strong>Dias em atraso:</strong> ${daysOverdue}</p>
      </div>
      
      <p style="color: #666;">Por favor, regularize sua situação o quanto antes.</p>
      
      ${paymentLink ? `
        <div style="text-align: center; margin: 30px 0;">
          <a href="${paymentLink}" style="background-color: #ef4444; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Pagar Agora
          </a>
        </div>
      ` : ''}
      
      <p style="color: #666; margin-top: 30px;">Dúvidas? Responda este email.</p>
      
      <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
        Gestor de Cobranças WhatsApp<br/>
        Este é um email automático, não responda diretamente.
      </p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: `Cobrança em atraso - ${formattedAmount}`,
    html
  });
}

/**
 * Email de relatório mensal
 */
export async function sendMonthlyReportEmail(
  email: string,
  clientName: string,
  reportData: {
    totalCharges: number;
    totalCollected: number;
    totalPending: number;
    conversionRate: number;
  }
) {
  const formattedCollected = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(reportData.totalCollected);

  const formattedPending = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(reportData.totalPending);

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Relatório Mensal</h2>
      
      <p style="color: #666;">Olá ${clientName},</p>
      
      <p style="color: #666;">Segue seu relatório mensal de cobranças:</p>
      
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 10px 0;"><strong>Total de cobranças:</strong> ${reportData.totalCharges}</p>
        <p style="margin: 10px 0;"><strong>Valor coletado:</strong> ${formattedCollected}</p>
        <p style="margin: 10px 0;"><strong>Valor pendente:</strong> ${formattedPending}</p>
        <p style="margin: 10px 0;"><strong>Taxa de conversão:</strong> ${reportData.conversionRate.toFixed(1)}%</p>
      </div>
      
      <p style="color: #666; margin-top: 30px;">Acesse seu painel para mais detalhes.</p>
      
      <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
        Gestor de Cobranças WhatsApp<br/>
        Este é um email automático, não responda diretamente.
      </p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: 'Seu relatório mensal de cobranças',
    html
  });
}
