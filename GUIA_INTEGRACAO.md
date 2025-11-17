# Guia de Integração - WhatsApp e Pagamentos

## Integração com WhatsApp Business API

### Pré-requisitos

1. **Conta Meta (Facebook):** Acesse [Meta for Developers](https://developers.facebook.com)
2. **WhatsApp Business Account:** Configure uma conta comercial
3. **Número de Telefone Verificado:** Número que será usado para enviar mensagens
4. **Access Token:** Credencial para autenticação na API

### Passo 1: Criar Aplicação no Meta for Developers

1. Acesse https://developers.facebook.com
2. Clique em "Meus Aplicativos"
3. Clique em "Criar Aplicativo"
4. Selecione "Tipo de Negócio"
5. Preencha os dados da aplicação
6. Clique em "Criar Aplicativo"

### Passo 2: Configurar WhatsApp Business

1. No dashboard da aplicação, clique em "Adicionar Produto"
2. Procure por "WhatsApp" e clique em "Configurar"
3. Siga o assistente de configuração
4. Conecte sua conta WhatsApp Business

### Passo 3: Obter Credenciais

1. **Access Token:**
   - Acesse a aba "Configurações"
   - Clique em "Tokens de Acesso"
   - Gere um novo token com escopo `whatsapp_business_messaging`

2. **Phone Number ID:**
   - Acesse a aba "API"
   - Procure por "Phone Numbers"
   - Copie o ID do seu número de telefone

3. **Business Account ID:**
   - Acesse a aba "API"
   - Procure por "Business Accounts"
   - Copie o ID da sua conta comercial

### Passo 4: Configurar no Sistema

1. Acesse a página "Configurações"
2. Preencha os campos:
   - **WhatsApp API Key:** Cole o Access Token
   - **WhatsApp Phone Number ID:** Cole o Phone Number ID
   - **WhatsApp Business Account ID:** Cole o Business Account ID
3. Clique em "Salvar"

### Passo 5: Testar Integração

```bash
# Teste de envio de mensagem
curl -X POST "https://graph.instagram.com/v18.0/YOUR_PHONE_NUMBER_ID/messages" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messaging_product": "whatsapp",
    "to": "5511999999999",
    "type": "text",
    "text": { "body": "Olá! Esta é uma mensagem de teste." }
  }'
```

## Implementação de Webhooks

### Configurar Webhook para Receber Mensagens

1. **Escolher URL Pública:**
   - Seu servidor deve estar acessível publicamente
   - Exemplo: `https://seu-dominio.com/api/webhooks/whatsapp`

2. **Configurar no Meta for Developers:**
   - Acesse "Configurações" > "Webhooks"
   - Clique em "Editar"
   - Preencha:
     - **URL de Callback:** `https://seu-dominio.com/api/webhooks/whatsapp`
     - **Token de Verificação:** Crie um token seguro (ex: uuid)

3. **Implementar Endpoint no Backend:**

```typescript
// server/webhooks/whatsapp.ts
import { Router } from "express";
import { createMessage } from "../db";

const router = Router();

// Webhook para verificação
router.get("/whatsapp", (req, res) => {
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  
  if (token === process.env.WHATSAPP_VERIFY_TOKEN) {
    res.send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Webhook para receber mensagens
router.post("/whatsapp", async (req, res) => {
  const body = req.body;

  if (body.object === "whatsapp_business_account") {
    const entry = body.entry[0];
    const changes = entry.changes[0];
    const value = changes.value;

    if (value.messages) {
      const message = value.messages[0];
      const from = message.from;
      const messageBody = message.text?.body;

      // Processar mensagem recebida
      await createMessage({
        userId: 1, // Obter do contexto
        customerId: 1, // Obter do banco de dados
        direction: "received",
        content: messageBody,
        whatsappMessageId: message.id,
        status: "delivered",
      });

      // Responder com ACK
      res.sendStatus(200);
    }
  } else {
    res.sendStatus(404);
  }
});

export default router;
```

## Envio de Mensagens

### Função para Enviar Mensagem

```typescript
// server/services/whatsapp.ts
import axios from "axios";

interface SendMessageParams {
  to: string;
  message: string;
  mediaUrl?: string;
  mediaType?: "image" | "document" | "audio" | "video";
}

export async function sendWhatsAppMessage(params: SendMessageParams) {
  const { to, message, mediaUrl, mediaType } = params;

  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_API_KEY;

  const url = `https://graph.instagram.com/v18.0/${phoneNumberId}/messages`;

  try {
    let payload: any = {
      messaging_product: "whatsapp",
      to: to.replace(/\D/g, ""), // Remove caracteres não numéricos
      type: mediaUrl ? "media" : "text",
    };

    if (mediaUrl) {
      payload[mediaType] = {
        link: mediaUrl,
      };
    } else {
      payload.text = { body: message };
    }

    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      messageId: response.data.messages[0].id,
    };
  } catch (error) {
    console.error("WhatsApp API Error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
```

### Integração com tRPC

```typescript
// server/routers.ts
messages: router({
  send: protectedProcedure
    .input(
      z.object({
        customerId: z.number(),
        content: z.string().min(1),
        mediaUrl: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const customer = await db.getCustomerById(input.customerId, ctx.user.id);
      if (!customer) throw new TRPCError({ code: "NOT_FOUND" });

      const result = await sendWhatsAppMessage({
        to: customer.whatsappPhone,
        message: input.content,
        mediaUrl: input.mediaUrl,
      });

      if (result.success) {
        await db.createMessage({
          userId: ctx.user.id,
          customerId: input.customerId,
          direction: "sent",
          content: input.content,
          whatsappMessageId: result.messageId,
          status: "sent",
        });
      }

      return result;
    }),
}),
```

## Integração com Mercado Pago

### Pré-requisitos

1. **Conta Mercado Pago:** Acesse [Mercado Pago](https://www.mercadopago.com.br)
2. **Credenciais:** Access Token e Client ID

### Passo 1: Obter Credenciais

1. Acesse https://www.mercadopago.com.br/developers
2. Clique em "Credenciais"
3. Copie o **Access Token** (Produção)
4. Copie o **Client ID**

### Passo 2: Configurar no Sistema

1. Acesse "Configurações"
2. Preencha o campo "Mercado Pago Access Token"
3. Clique em "Salvar"

### Passo 3: Implementar Geração de Link

```typescript
// server/services/mercadoPago.ts
import axios from "axios";

interface CreatePaymentLinkParams {
  amount: number; // Em centavos
  description: string;
  customerName: string;
  customerEmail: string;
  customerId: number;
  debtId: number;
}

export async function createMercadoPagoLink(params: CreatePaymentLinkParams) {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;

  const url = "https://api.mercadopago.com/checkout/preferences";

  try {
    const response = await axios.post(
      url,
      {
        items: [
          {
            title: params.description,
            quantity: 1,
            currency_id: "BRL",
            unit_price: params.amount / 100,
          },
        ],
        payer: {
          name: params.customerName,
          email: params.customerEmail,
        },
        external_reference: `debt_${params.debtId}`,
        notification_url: `${process.env.APP_URL}/api/webhooks/mercadopago`,
        back_urls: {
          success: `${process.env.APP_URL}/payments/success`,
          failure: `${process.env.APP_URL}/payments/failure`,
          pending: `${process.env.APP_URL}/payments/pending`,
        },
        auto_return: "approved",
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return {
      success: true,
      url: response.data.init_point,
      externalId: response.data.id,
    };
  } catch (error) {
    console.error("Mercado Pago API Error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
```

### Webhook para Notificações

```typescript
// server/webhooks/mercadopago.ts
import { Router } from "express";
import { updateDebt } from "../db";

const router = Router();

router.post("/mercadopago", async (req, res) => {
  const { data } = req.body;

  if (data.id) {
    try {
      // Obter detalhes do pagamento
      const payment = await axios.get(
        `https://api.mercadopago.com/v1/payments/${data.id}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}`,
          },
        }
      );

      if (payment.data.status === "approved") {
        const debtId = parseInt(payment.data.external_reference.split("_")[1]);

        // Atualizar status da dívida
        await updateDebt(debtId, 1, {
          status: "paid",
          paymentDate: new Date(),
          paymentMethod: "mercado_pago",
        });
      }

      res.sendStatus(200);
    } catch (error) {
      console.error("Webhook Error:", error);
      res.sendStatus(500);
    }
  }
});

export default router;
```

## Integração com PagSeguro

### Pré-requisitos

1. **Conta PagSeguro:** Acesse [PagSeguro](https://www.pagseguro.com.br)
2. **Token:** API Token para autenticação

### Passo 1: Obter Token

1. Acesse https://www.pagseguro.com.br/myaccount
2. Clique em "Integrações"
3. Copie o **Token**

### Passo 2: Configurar no Sistema

1. Acesse "Configurações"
2. Preencha o campo "PagSeguro Token"
3. Clique em "Salvar"

### Passo 3: Implementar Geração de Link

```typescript
// server/services/pagseguro.ts
import axios from "axios";

interface CreatePaymentLinkParams {
  amount: number; // Em centavos
  description: string;
  customerName: string;
  customerEmail: string;
  debtId: number;
}

export async function createPagSeguroLink(params: CreatePaymentLinkParams) {
  const token = process.env.PAGSEGURO_TOKEN;

  const url = "https://api.pagseguro.com/charges";

  try {
    const response = await axios.post(
      url,
      {
        reference_id: `debt_${params.debtId}`,
        description: params.description,
        amount_in_cents: params.amount,
        customer: {
          name: params.customerName,
          email: params.customerEmail,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    return {
      success: true,
      url: response.data.link,
      externalId: response.data.id,
    };
  } catch (error) {
    console.error("PagSeguro API Error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
```

## Agendador de Tarefas

### Implementar Envio Automático de Mensagens

```typescript
// server/jobs/sendScheduledMessages.ts
import cron from "node-cron";
import { getPendingScheduledMessages, updateScheduledMessage, getDebtById, getCustomerById, getMessageTemplateById } from "../db";
import { sendWhatsAppMessage } from "../services/whatsapp";

// Executar a cada minuto
cron.schedule("* * * * *", async () => {
  try {
    const pendingMessages = await getPendingScheduledMessages();

    for (const message of pendingMessages) {
      try {
        const debt = await getDebtById(message.debtId, message.userId);
        const customer = await getCustomerById(message.customerId, message.userId);
        const template = await getMessageTemplateById(message.messageTemplateId, message.userId);

        if (!debt || !customer || !template) continue;

        // Substituir variáveis no template
        let content = template.content;
        content = content.replace("{{nome_cliente}}", customer.name);
        content = content.replace("{{valor_divida}}", (debt.amount / 100).toFixed(2));
        content = content.replace("{{data_vencimento}}", debt.dueDate.toLocaleDateString("pt-BR"));

        // Enviar mensagem
        const result = await sendWhatsAppMessage({
          to: customer.whatsappPhone,
          message: content,
        });

        if (result.success) {
          await updateScheduledMessage(message.id, {
            status: "sent",
            sentAt: new Date(),
            whatsappMessageId: result.messageId,
          });
        } else {
          await updateScheduledMessage(message.id, {
            status: "failed",
            errorMessage: result.error,
          });
        }
      } catch (error) {
        console.error("Error sending scheduled message:", error);
        await updateScheduledMessage(message.id, {
          status: "failed",
          errorMessage: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  } catch (error) {
    console.error("Error in scheduled messages job:", error);
  }
});
```

## Variáveis de Ambiente

```bash
# WhatsApp
WHATSAPP_API_KEY=seu_access_token
WHATSAPP_PHONE_NUMBER_ID=seu_phone_number_id
WHATSAPP_BUSINESS_ACCOUNT_ID=seu_business_account_id
WHATSAPP_VERIFY_TOKEN=seu_token_de_verificacao

# Mercado Pago
MERCADO_PAGO_ACCESS_TOKEN=seu_access_token

# PagSeguro
PAGSEGURO_TOKEN=seu_token

# Aplicação
APP_URL=https://seu-dominio.com
```

## Testes

### Testar Envio de Mensagem

```bash
curl -X POST "http://localhost:3000/api/trpc/messages.send" \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": 1,
    "content": "Olá! Esta é uma mensagem de teste."
  }'
```

### Testar Geração de Link de Pagamento

```bash
curl -X POST "http://localhost:3000/api/trpc/paymentLinks.create" \
  -H "Content-Type: application/json" \
  -d '{
    "debtId": 1,
    "customerId": 1,
    "externalId": "test_123",
    "provider": "mercado_pago",
    "url": "https://mercadopago.com.br/checkout/test"
  }'
```

## Troubleshooting

### Erro: "WhatsApp API error"
- Verifique se o Access Token está correto
- Certifique-se de que o número de telefone está verificado
- Verifique se o template de mensagem está aprovado

### Erro: "Mercado Pago API error"
- Verifique se o Access Token está correto
- Certifique-se de que a conta está ativa
- Verifique se o valor é válido (mínimo R$ 1,00)

### Erro: "PagSeguro API error"
- Verifique se o Token está correto
- Certifique-se de que a conta está ativa
- Verifique se o valor é válido

---

**Desenvolvido com ❤️ usando Manus Platform**
