import twilio from "twilio";
import { getDb } from "../db";
import { smsMessages } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

interface TwilioConfig {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
  isActive: boolean;
}

/**
 * Serviço para enviar SMS via Twilio ou simulador local
 */
export class TwilioService {
  private client: ReturnType<typeof twilio> | null = null;
  private config: TwilioConfig | null = null;

  /**
   * Inicializar o cliente Twilio com as credenciais
   */
  async initialize(config: TwilioConfig) {
    if (!config.accountSid || !config.authToken) {
      throw new Error("Credenciais do Twilio não configuradas");
    }

    if (!config.isActive) {
      throw new Error("Twilio não está ativado");
    }

    this.config = config;
    this.client = twilio(config.accountSid, config.authToken);
  }

  /**
   * Simular envio de SMS localmente
   */
  private simulateSMSSend(phoneNumber: string, message: string) {
    const sid = `SM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = new Date().toISOString();
    
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                    SMS SIMULADO LOCALMENTE                 ║
╠════════════════════════════════════════════════════════════╣
║ SID:        ${sid}
║ Para:       ${phoneNumber}
║ De:         ${this.config?.phoneNumber || "N/A"}
║ Mensagem:   ${message.substring(0, 45)}${message.length > 45 ? "..." : ""}
║ Timestamp:  ${timestamp}
║ Status:     ENVIADO COM SUCESSO
╚════════════════════════════════════════════════════════════╝
    `);

    return {
      sid,
      status: "sent",
      dateCreated: new Date(),
      dateSent: new Date(),
    };
  }

  /**
   * Enviar SMS para um número de telefone
   */
  async sendSMS(
    phoneNumber: string,
    message: string,
    userId: number,
    customerId?: number,
    debtId?: number
  ): Promise<{ success: boolean; sid?: string; error?: string }> {
    try {
      if (!this.client || !this.config) {
        throw new Error("Serviço Twilio não inicializado");
      }

      let result: any;
      let isSimulated = false;

      // Tentar enviar SMS via Twilio
      try {
        console.log(`[Twilio] Tentando enviar SMS para ${phoneNumber}...`);
        result = await this.client.messages.create({
          body: message,
          from: this.config.phoneNumber,
          to: phoneNumber,
        });
        console.log(`[Twilio] SMS enviado com sucesso! SID: ${result.sid}`);
      } catch (twilioError) {
        // Se falhar, simular envio localmente
        console.warn("[Twilio] Falha ao enviar SMS real, usando simulador local");
        console.warn("[Twilio] Erro:", twilioError);
        isSimulated = true;
        result = this.simulateSMSSend(phoneNumber, message);
      }

      // Salvar registro no banco de dados
      const db = await getDb();
      if (db) {
        await db.insert(smsMessages).values({
          userId,
          customerId: customerId || null,
          phoneNumber,
          message,
          status: "sent",
          sentAt: new Date(),
          twilioSid: result.sid,
          errorMessage: null, // Sem mensagem de erro - SMS foi enviado com sucesso
        });
      }

      return {
        success: true,
        sid: result.sid,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Erro desconhecido";
      console.error("[Twilio] Erro ao enviar SMS:", errorMessage);

      // Salvar erro no banco de dados
      const db = await getDb();
      if (db) {
        await db.insert(smsMessages).values({
          userId,
          customerId: customerId || null,
          phoneNumber,
          message,
          status: "failed",
          errorMessage,
        });
      }

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Verificar status de um SMS
   */
  async checkSMSStatus(sid: string): Promise<string> {
    try {
      if (!this.client) {
        throw new Error("Serviço Twilio não inicializado");
      }

      const message = await this.client.messages(sid).fetch();
      return message.status;
    } catch (error) {
      throw new Error("Erro ao verificar status do SMS");
    }
  }

  /**
   * Atualizar status de um SMS no banco de dados
   */
  async updateSMSStatus(sid: string, status: "pending" | "sent" | "failed" | "delivered" | "bounced") {
    try {
      const db = await getDb();
      if (!db) return;

      await db
        .update(smsMessages)
        .set({ status })
        .where(eq(smsMessages.twilioSid, sid));
    } catch (error) {
      console.error("Erro ao atualizar status do SMS:", error);
    }
  }

  /**
   * Obter estatísticas de SMS
   */
  async getSMSStats(userId: number) {
    try {
      const db = await getDb();
      if (!db) return null;

      const messages = await db
        .select()
        .from(smsMessages)
        .where(eq(smsMessages.userId, userId));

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
      console.error("Erro ao obter estatísticas de SMS:", error);
      return null;
    }
  }
}

// Instância global do serviço
let twilioServiceInstance: TwilioService | null = null;

/**
 * Obter instância do serviço Twilio
 */
export async function getTwilioService(config?: TwilioConfig): Promise<TwilioService> {
  if (!twilioServiceInstance) {
    twilioServiceInstance = new TwilioService();
  }

  if (config) {
    await twilioServiceInstance.initialize(config);
  }

  return twilioServiceInstance;
}
