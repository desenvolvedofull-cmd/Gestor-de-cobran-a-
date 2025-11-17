import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router, adminSessionProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { scheduledMessagesRouter } from "./routers/scheduledMessages";
import { automationsRouter } from "./routers/automations";
import { webhooksRouter } from "./routers/webhooks";
import { templatesRouter } from "./routers/templates";
import { notificationsRouter } from "./routers/notifications";
import { twilioRouter } from "./routers/twilio";
import { smsTemplatesRouter } from "./routers/smsTemplates";
import { leadsRouter } from "./routers/leads";
import { leadsAdvancedRouter } from "./routers/leadsAdvanced";
import { systemNotificationsRouter } from "./routers/systemNotifications";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // CLIENTES
  customers: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getCustomersByUserId(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const customer = await db.getCustomerById(input.id, ctx.user.id);
        if (!customer) throw new TRPCError({ code: "NOT_FOUND" });
        return customer;
      }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          cpfCnpj: z.string().min(1),
          email: z.string().email().optional(),
          whatsappPhone: z.string().min(1),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return db.createCustomer({
          userId: ctx.user.id,
          ...input,
        });
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          cpfCnpj: z.string().optional(),
          email: z.string().email().optional(),
          whatsappPhone: z.string().optional(),
          status: z.enum(["active", "inactive", "blocked"]).optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return db.updateCustomer(id, ctx.user.id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return db.deleteCustomer(input.id, ctx.user.id);
      }),
  }),

  // DIVIDAS
  debts: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getDebtsByUserId(ctx.user.id);
    }),

    listByCustomer: protectedProcedure
      .input(z.object({ customerId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.getDebtsByCustomerId(input.customerId, ctx.user.id);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const debt = await db.getDebtById(input.id, ctx.user.id);
        if (!debt) throw new TRPCError({ code: "NOT_FOUND" });
        return debt;
      }),

    create: protectedProcedure
      .input(
        z.object({
          customerId: z.number(),
          description: z.string().min(1),
          amount: z.number().int().positive(),
          dueDate: z.date(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const customer = await db.getCustomerById(input.customerId, ctx.user.id);
        if (!customer) throw new TRPCError({ code: "NOT_FOUND", message: "Customer not found" });

        return db.createDebt({
          userId: ctx.user.id,
          ...input,
        });
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          description: z.string().optional(),
          amount: z.number().int().positive().optional(),
          dueDate: z.date().optional(),
          status: z.enum(["open", "negotiating", "paid", "overdue", "cancelled"]).optional(),
          paymentDate: z.date().optional(),
          paymentMethod: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return db.updateDebt(id, ctx.user.id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return db.deleteDebt(input.id, ctx.user.id);
      }),
  }),

  // TEMPLATES DE MENSAGENS
  messageTemplates: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getMessageTemplatesByUserId(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const template = await db.getMessageTemplateById(input.id, ctx.user.id);
        if (!template) throw new TRPCError({ code: "NOT_FOUND" });
        return template;
      }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          content: z.string().min(1),
          type: z.enum(["greeting", "reminder", "alert", "negotiation", "payment_link", "custom"]),
          variables: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return db.createMessageTemplate({
          userId: ctx.user.id,
          ...input,
        });
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          content: z.string().optional(),
          type: z.enum(["greeting", "reminder", "alert", "negotiation", "payment_link", "custom"]).optional(),
          variables: z.string().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return db.updateMessageTemplate(id, ctx.user.id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return db.deleteMessageTemplate(input.id, ctx.user.id);
      }),
  }),

  // REGUAS DE COBRANCA
  collectionRules: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getCollectionRulesByUserId(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const rule = await db.getCollectionRuleById(input.id, ctx.user.id);
        if (!rule) throw new TRPCError({ code: "NOT_FOUND" });
        return rule;
      }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().optional(),
          triggerType: z.enum(["on_due_date", "days_before_due", "days_after_due", "on_payment", "manual"]),
          triggerDays: z.number().int().optional(),
          messageTemplateId: z.number(),
          sequence: z.number().int().positive(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const template = await db.getMessageTemplateById(input.messageTemplateId, ctx.user.id);
        if (!template) throw new TRPCError({ code: "NOT_FOUND", message: "Template not found" });

        return db.createCollectionRule({
          userId: ctx.user.id,
          ...input,
        });
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          description: z.string().optional(),
          triggerType: z.enum(["on_due_date", "days_before_due", "days_after_due", "on_payment", "manual"]).optional(),
          triggerDays: z.number().int().optional(),
          messageTemplateId: z.number().optional(),
          sequence: z.number().int().positive().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return db.updateCollectionRule(id, ctx.user.id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return db.deleteCollectionRule(input.id, ctx.user.id);
      }),
  }),

  // MENSAGENS AGENDADAS
  scheduledMessages: scheduledMessagesRouter,

  // AUTOMAÇÕES RECORRENTES
  automations: automationsRouter,

  // WEBHOOKS
  webhooks: webhooksRouter,

  // TEMPLATES COM VARIÁVEIS
  templates: templatesRouter,

  // NOTIFICAÇÕES, EMAIL E SEGMENTAÇÃO
  notifications: notificationsRouter,

  // TWILIO SMS
  twilio: twilioRouter,

  // SMS TEMPLATES
  smsTemplates: smsTemplatesRouter,

  // BUSCAR LEADS COM IA
  leads: leadsRouter,
  leadsAdvanced: leadsAdvancedRouter,

  // NOTIFICAÇÕES DE SISTEMA
  systemNotifications: systemNotificationsRouter,

  // MENSAGENS
  messages: router({
    listByCustomer: protectedProcedure
      .input(z.object({ customerId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.getMessagesByCustomerId(input.customerId, ctx.user.id);
      }),

    listByDebt: protectedProcedure
      .input(z.object({ debtId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.getMessagesByDebtId(input.debtId, ctx.user.id);
      }),

    create: protectedProcedure
      .input(
        z.object({
          customerId: z.number(),
          debtId: z.number().optional(),
          direction: z.enum(["sent", "received"]),
          content: z.string().min(1),
          mediaUrl: z.string().optional(),
          mediaType: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return db.createMessage({
          userId: ctx.user.id,
          ...input,
        });
      }),
  }),

  // LINKS DE PAGAMENTO
  paymentLinks: router({
    listByDebt: protectedProcedure
      .input(z.object({ debtId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.getPaymentLinksByDebtId(input.debtId, ctx.user.id);
      }),

    create: protectedProcedure
      .input(
        z.object({
          debtId: z.number(),
          customerId: z.number(),
          externalId: z.string().min(1),
          provider: z.enum(["mercado_pago", "pagseguro", "other"]),
          url: z.string().url(),
          expiresAt: z.date().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return db.createPaymentLink({
          userId: ctx.user.id,
          ...input,
        });
      }),
  }),

  // CONFIGURACOES
  config: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserConfig(ctx.user.id);
    }),

    update: protectedProcedure
      .input(
        z.object({
          whatsappApiKey: z.string().optional(),
          whatsappPhoneNumberId: z.string().optional(),
          whatsappBusinessAccountId: z.string().optional(),
          mercadoPagoAccessToken: z.string().optional(),
          pagSeguroToken: z.string().optional(),
          notificationEmail: z.string().email().optional(),
          autoSendMessages: z.boolean().optional(),
          timezone: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return db.createOrUpdateUserConfig(ctx.user.id, input);
      }),
  }),

  // RELATORIOS
  reports: router({
    summary: protectedProcedure.query(async ({ ctx }) => {
      const debts = await db.getDebtsByUserId(ctx.user.id);
      const customers = await db.getCustomersByUserId(ctx.user.id);

      const totalDebt = debts.reduce((sum, d) => sum + d.amount, 0);
      const paidDebt = debts
        .filter(d => d.status === "paid")
        .reduce((sum, d) => sum + d.amount, 0);
      const overdueDebt = debts
        .filter(d => d.status === "overdue")
        .reduce((sum, d) => sum + d.amount, 0);
      const openDebt = debts
        .filter(d => d.status === "open")
        .reduce((sum, d) => sum + d.amount, 0);

      return {
        totalCustomers: customers.length,
        totalDebts: debts.length,
        totalDebtAmount: totalDebt,
        paidAmount: paidDebt,
        overdueAmount: overdueDebt,
        openAmount: openDebt,
        debtsByStatus: {
          open: debts.filter(d => d.status === "open").length,
          negotiating: debts.filter(d => d.status === "negotiating").length,
          paid: debts.filter(d => d.status === "paid").length,
          overdue: debts.filter(d => d.status === "overdue").length,
          cancelled: debts.filter(d => d.status === "cancelled").length,
        },
      };
    }),

    debtsByStatus: protectedProcedure.query(async ({ ctx }) => {
      const debts = await db.getDebtsByUserId(ctx.user.id);
      return debts.reduce(
        (acc, debt) => {
          const status = debt.status;
          if (!acc[status]) acc[status] = [];
          acc[status].push(debt);
          return acc;
        },
        {} as Record<string, typeof debts>
      );
    }),

    overdueDebts: protectedProcedure.query(async ({ ctx }) => {
      const debts = await db.getDebtsByUserId(ctx.user.id);
      return debts.filter(d => d.status === "overdue" || (d.dueDate < new Date() && d.status === "open"));
    }),
  }),

  admin: router({
    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminEmail || !adminPassword) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Admin credentials not configured",
          });
        }

        if (input.email !== adminEmail || input.password !== adminPassword) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Email ou senha inválidos",
          });
        }

        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie("adminSession", JSON.stringify({
          email: input.email,
          loginTime: new Date().toISOString(),
          isAdmin: true,
        }), {
          ...cookieOptions,
          maxAge: 24 * 60 * 60 * 1000,
        });

        return {
          success: true,
          message: "Login realizado com sucesso",
        };
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie("adminSession", { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      };
    }),
  }),

  systemUser: router({
    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        console.log("[systemUser.login] Tentativa de login com email:", input.email);
        const user = await db.verifySystemUserPassword(input.email, input.password);
        console.log("[systemUser.login] Resultado da verificação:", !!user);
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Email ou senha inválidos",
          });
        }
        console.log("[systemUser.login] Login bem-sucedido para:", input.email);

        if (!user.isActive) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Usuário desativado",
          });
        }

        await db.updateSystemUserLastLogin(user.id);

        const cookieOptions = getSessionCookieOptions(ctx.req);
        const sessionData = {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          loginTime: new Date().toISOString(),
        };
        console.log("[systemUser.login] Criando cookie com dados:", sessionData);
        ctx.res.cookie("systemUserSession", JSON.stringify(sessionData), {
          ...cookieOptions,
          maxAge: 24 * 60 * 60 * 1000,
        });
        console.log("[systemUser.login] Cookie criado com sucesso");

        return {
          success: true,
          message: "Login realizado com sucesso",
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          },
        };
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie("systemUserSession", { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      };
    }),
  }),

  systemUserManagement: router({
    list: adminSessionProcedure.query(async () => {
      return db.getAllSystemUsers();
    }),

    create: adminSessionProcedure
      .input(z.object({
        name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
        role: z.enum(["user", "manager", "supervisor"]).default("user"),
      }))
      .mutation(async ({ input }) => {
        const existing = await db.getSystemUserByEmail(input.email);
        if (existing) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Email ja existe no sistema",
          });
        }

        return db.createSystemUser({
          name: input.name,
          email: input.email,
          password: input.password,
          role: input.role,
          isActive: true,
        });
      }),

    update: adminSessionProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        password: z.string().min(6).optional(),
        role: z.enum(["user", "manager", "supervisor"]).optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateSystemUser(id, data);
      }),

    delete: adminSessionProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.deleteSystemUser(input.id);
      }),
  }),

  // STRIPE PAYMENTS
  stripe: router({
    // Listar produtos
    listProducts: protectedProcedure.query(async ({ ctx }) => {
      return db.getStripeProductsByUserId(ctx.user.id);
    }),

    // Obter detalhes de um produto com seus preços
    getProduct: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ ctx, input }) => {
        const product = await db.getStripeProductById(input.productId, ctx.user.id);
        if (!product) throw new TRPCError({ code: "NOT_FOUND" });
        const prices = await db.getStripePricesByProductId(product.stripeProductId);
        return { ...product, prices };
      }),

    // Listar preços de um produto
    listPrices: protectedProcedure
      .input(z.object({ stripeProductId: z.string() }))
      .query(async ({ input }) => {
        return db.getStripePricesByProductId(input.stripeProductId);
      }),

    // Criar sessão de checkout
    createCheckoutSession: protectedProcedure
      .input(z.object({
        stripePriceId: z.string(),
        successUrl: z.string().url(),
        cancelUrl: z.string().url(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Aqui você integraria com a API Stripe
        // Por enquanto, retornamos um objeto mock
        return {
          sessionId: `cs_${Date.now()}`,
          url: `https://checkout.stripe.com/pay/${Date.now()}`,
        };
      }),

    // Listar histórico de pagamentos
    listPayments: protectedProcedure.query(async ({ ctx }) => {
      return db.getStripePaymentsByUserId(ctx.user.id);
    }),

    // Listar assinaturas ativas
    listSubscriptions: protectedProcedure.query(async ({ ctx }) => {
      return db.getStripeSubscriptionsByUserId(ctx.user.id);
    }),

    // Obter detalhes de uma assinatura
    getSubscription: protectedProcedure
      .input(z.object({ subscriptionId: z.number() }))
      .query(async ({ ctx, input }) => {
        const subscription = await db.getStripeSubscriptionById(input.subscriptionId, ctx.user.id);
        if (!subscription) throw new TRPCError({ code: "NOT_FOUND" });
        return subscription;
      }),

    // Cancelar assinatura
    cancelSubscription: protectedProcedure
      .input(z.object({ subscriptionId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return db.cancelStripeSubscription(input.subscriptionId, ctx.user.id);
      }),
  }),

  // FEEDBACK
  feedback: router({
    // Criar feedback (usuários padrão)
    create: protectedProcedure
      .input(z.object({
        subject: z.string().min(1).max(255),
        message: z.string().min(1),
        category: z.enum(["bug", "feature_request", "improvement", "complaint", "praise", "other"]).default("other"),
        priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
        attachmentUrl: z.string().url().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createFeedback({
          userId: ctx.user.id,
          ...input,
        });
      }),

    // Listar feedback do usuário
    listByUser: protectedProcedure.query(async ({ ctx }) => {
      return db.getFeedbacksByUserId(ctx.user.id);
    }),

    // Obter detalhes de um feedback
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const feedback = await db.getFeedbackById(input.id);
        if (!feedback || feedback.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return feedback;
      }),

    // Listar todos os feedbacks (apenas admin)
    listAll: adminSessionProcedure.query(async () => {
      return db.getAllFeedbacks(100, 0);
    }),

    // Atualizar status de feedback (apenas admin)
    updateStatus: adminSessionProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["new", "read", "in_progress", "resolved", "closed"]),
      }))
      .mutation(async ({ input }) => {
        const feedback = await db.getFeedbackById(input.id);
        if (!feedback) throw new TRPCError({ code: "NOT_FOUND" });
        
        const readAt = input.status === "read" ? new Date() : (feedback.readAt || undefined);
        const resolvedAt = input.status === "resolved" ? new Date() : (feedback.resolvedAt || undefined);
        
        return db.updateFeedbackStatus(input.id, input.status, readAt, resolvedAt);
      }),

    // Obter contagem de feedbacks novos (apenas admin)
    getNewCount: adminSessionProcedure.query(async () => {
      return db.getNewFeedbackCount();
    }),

    // Criar resposta de feedback (apenas admin)
    createResponse: adminSessionProcedure
      .input(z.object({
        feedbackId: z.number(),
        message: z.string().min(1),
        isInternal: z.boolean().default(false),
        adminId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const feedback = await db.getFeedbackById(input.feedbackId);
        if (!feedback) throw new TRPCError({ code: "NOT_FOUND" });
        
        // Marcar feedback como lido se não for interno
        if (!input.isInternal && feedback.status === "new") {
          await db.updateFeedbackStatus(input.feedbackId, "read", new Date());
        }
        
        return db.createFeedbackResponse({
          feedbackId: input.feedbackId,
          adminId: input.adminId,
          message: input.message,
          isInternal: input.isInternal,
        });
      }),

    // Listar respostas de um feedback
    listResponses: protectedProcedure
      .input(z.object({ feedbackId: z.number() }))
      .query(async ({ ctx, input }) => {
        const feedback = await db.getFeedbackById(input.feedbackId);
        if (!feedback || feedback.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return db.getFeedbackResponsesByFeedbackId(input.feedbackId);
      }),
  }),

  // NOTIFICAÇÕES DE ATRASO
  delayedNotifications: router({
    getConfig: protectedProcedure.query(async ({ ctx }) => {
      return db.getDelayedNotificationConfig(ctx.user.id);
    }),

    updateConfig: protectedProcedure
      .input(
        z.object({
          isEnabled: z.boolean(),
          delayDays: z.number().min(1).max(365),
          notificationType: z.enum(["dashboard", "email", "both"]),
          sendToEmail: z.boolean().optional(),
          emailAddress: z.string().email().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return db.upsertDelayedNotificationConfig({
          userId: ctx.user.id,
          ...input,
        });
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getDelayedNotificationsByUser(ctx.user.id);
    }),

    getUnread: protectedProcedure.query(async ({ ctx }) => {
      return db.getUnreadDelayedNotifications(ctx.user.id);
    }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const notification = await db.getDelayedNotificationById(input.id);
        if (!notification || notification.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return db.markDelayedNotificationAsRead(input.id);
      }),

    dismiss: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const notification = await db.getDelayedNotificationById(input.id);
        if (!notification || notification.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return db.dismissDelayedNotification(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
