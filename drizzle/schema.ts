import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, index } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ============ MÓDULO DE ADMINISTRADOR ============

export const admins = mysqlTable("admins", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastLogin: timestamp("lastLogin"),
}, (table) => ({
  emailIdx: index("idx_admins_email").on(table.email),
}));

export type Admin = typeof admins.$inferSelect;
export type InsertAdmin = typeof admins.$inferInsert;

// ============ MÓDULO DE USUÁRIOS DO SISTEMA ============

export const systemUsers = mysqlTable("systemUsers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["user", "manager", "supervisor"]).default("user").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastLogin: timestamp("lastLogin"),
}, (table) => ({
  emailIdx: index("idx_systemUsers_email").on(table.email),
}));

export type SystemUser = typeof systemUsers.$inferSelect;
export type InsertSystemUser = typeof systemUsers.$inferInsert;

// ============ MÓDULO DE CLIENTES E DÍVIDAS ============

export const customers = mysqlTable("customers", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  cpfCnpj: varchar("cpfCnpj", { length: 20 }).notNull(),
  email: varchar("email", { length: 320 }),
  whatsappPhone: varchar("whatsappPhone", { length: 20 }).notNull(),
  status: mysqlEnum("status", ["active", "inactive", "blocked"]).default("active").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_customers_userId").on(table.userId),
  cpfCnpjIdx: index("idx_customers_cpfCnpj").on(table.cpfCnpj),
}));

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = typeof customers.$inferInsert;

export const debts = mysqlTable("debts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  customerId: int("customerId").notNull(),
  description: varchar("description", { length: 255 }).notNull(),
  amount: int("amount").notNull(), // Armazenar em centavos (ex: 10000 = R$ 100,00)
  dueDate: timestamp("dueDate").notNull(),
  status: mysqlEnum("status", ["open", "negotiating", "paid", "overdue", "cancelled"]).default("open").notNull(),
  paymentDate: timestamp("paymentDate"),
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_debts_userId").on(table.userId),
  customerIdIdx: index("idx_debts_customerId").on(table.customerId),
  statusIdx: index("idx_debts_status").on(table.status),
}));

export type Debt = typeof debts.$inferSelect;
export type InsertDebt = typeof debts.$inferInsert;

// ============ MÓDULO DE COMUNICAÇÃO E AUTOMAÇÃO ============

export const messageTemplates = mysqlTable("messageTemplates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  content: text("content").notNull(),
  variables: text("variables"), // JSON: ["{{nome_cliente}}", "{{valor_divida}}"]
  type: mysqlEnum("type", ["greeting", "reminder", "alert", "negotiation", "payment_link", "custom"]).default("custom").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_messageTemplates_userId").on(table.userId),
}));

export type MessageTemplate = typeof messageTemplates.$inferSelect;
export type InsertMessageTemplate = typeof messageTemplates.$inferInsert;

export const collectionRules = mysqlTable("collectionRules", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  triggerType: mysqlEnum("triggerType", ["on_due_date", "days_before_due", "days_after_due", "on_payment", "manual"]).notNull(),
  triggerDays: int("triggerDays"), // Número de dias antes/depois do vencimento
  messageTemplateId: int("messageTemplateId").notNull(),
  sequence: int("sequence").notNull(), // Ordem na régua de cobrança
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_collectionRules_userId").on(table.userId),
}));

export type CollectionRule = typeof collectionRules.$inferSelect;
export type InsertCollectionRule = typeof collectionRules.$inferInsert;

export const scheduledMessages = mysqlTable("scheduledMessages", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  debtId: int("debtId"),
  customerId: int("customerId").notNull(),
  messageTemplateId: int("messageTemplateId"),
  phoneNumber: varchar("phoneNumber", { length: 20 }).notNull(),
  messageType: mysqlEnum("messageType", ["whatsapp", "email"]).default("whatsapp").notNull(),
  subject: varchar("subject", { length: 255 }),
  body: text("body").notNull(),
  scheduledFor: timestamp("scheduledFor").notNull(),
  status: mysqlEnum("status", ["pending", "sent", "failed", "cancelled"]).default("pending").notNull(),
  sentAt: timestamp("sentAt"),
  errorMessage: text("errorMessage"),
  whatsappMessageId: varchar("whatsappMessageId", { length: 255 }),
  retryCount: int("retryCount").default(0).notNull(),
  maxRetries: int("maxRetries").default(3).notNull(),
  nextRetryAt: timestamp("nextRetryAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_scheduledMessages_userId").on(table.userId),
  statusIdx: index("idx_scheduledMessages_status").on(table.status),
  scheduledForIdx: index("idx_scheduledMessages_scheduledFor").on(table.scheduledFor),
  phoneNumberIdx: index("idx_scheduledMessages_phoneNumber").on(table.phoneNumber),
}));

export type ScheduledMessage = typeof scheduledMessages.$inferSelect;
export type InsertScheduledMessage = typeof scheduledMessages.$inferInsert;

// ============ MÓDULO DE INTERAÇÃO E MONITORAMENTO ============

export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  customerId: int("customerId").notNull(),
  debtId: int("debtId"),
  direction: mysqlEnum("direction", ["sent", "received"]).notNull(),
  content: text("content").notNull(),
  whatsappMessageId: varchar("whatsappMessageId", { length: 255 }),
  status: mysqlEnum("status", ["pending", "sent", "delivered", "read", "failed"]).default("pending").notNull(),
  mediaUrl: varchar("mediaUrl", { length: 500 }),
  mediaType: varchar("mediaType", { length: 50 }), // image, document, audio, video
  responseKeywords: text("responseKeywords"), // JSON: ["pago", "negociar", "amanhã"]
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_messages_userId").on(table.userId),
  customerIdIdx: index("idx_messages_customerId").on(table.customerId),
  debtIdIdx: index("idx_messages_debtId").on(table.debtId),
}));

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

// ============ MÓDULO DE PAGAMENTOS ============

export const paymentLinks = mysqlTable("paymentLinks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  debtId: int("debtId").notNull(),
  customerId: int("customerId").notNull(),
  externalId: varchar("externalId", { length: 255 }).notNull(), // ID do Mercado Pago ou PagSeguro
  provider: mysqlEnum("provider", ["mercado_pago", "pagseguro", "other"]).notNull(),
  url: varchar("url", { length: 500 }).notNull(),
  status: mysqlEnum("status", ["pending", "completed", "expired", "cancelled"]).default("pending").notNull(),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_paymentLinks_userId").on(table.userId),
  debtIdIdx: index("idx_paymentLinks_debtId").on(table.debtId),
}));

export type PaymentLink = typeof paymentLinks.$inferSelect;
export type InsertPaymentLink = typeof paymentLinks.$inferInsert;

// ============ MÓDULO DE CONFIGURAÇÕES ============

export const userConfigs = mysqlTable("userConfigs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  whatsappApiKey: varchar("whatsappApiKey", { length: 500 }),
  whatsappPhoneNumberId: varchar("whatsappPhoneNumberId", { length: 255 }),
  whatsappBusinessAccountId: varchar("whatsappBusinessAccountId", { length: 255 }),
  mercadoPagoAccessToken: varchar("mercadoPagoAccessToken", { length: 500 }),
  pagSeguroToken: varchar("pagSeguroToken", { length: 500 }),
  notificationEmail: varchar("notificationEmail", { length: 320 }),
  autoSendMessages: boolean("autoSendMessages").default(true).notNull(),
  timezone: varchar("timezone", { length: 50 }).default("America/Sao_Paulo").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_userConfigs_userId").on(table.userId),
}));

export type UserConfig = typeof userConfigs.$inferSelect;
export type InsertUserConfig = typeof userConfigs.$inferInsert;

// ============ MÓDULO DE NOTIFICAÇÕES ============

export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["info", "success", "warning", "error", "payment", "overdue", "customer", "system"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  icon: varchar("icon", { length: 50 }), // lucide icon name
  actionUrl: varchar("actionUrl", { length: 500 }), // Link para ação
  actionLabel: varchar("actionLabel", { length: 100 }), // Label do botão
  relatedEntityType: varchar("relatedEntityType", { length: 100 }), // customer, debt, payment, etc
  relatedEntityId: int("relatedEntityId"),
  isRead: boolean("isRead").default(false).notNull(),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_notifications_userId").on(table.userId),
  isReadIdx: index("idx_notifications_isRead").on(table.isRead),
  createdAtIdx: index("idx_notifications_createdAt").on(table.createdAt),
}));

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

export const notificationPreferences = mysqlTable("notificationPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  emailNotifications: boolean("emailNotifications").default(true).notNull(),
  whatsappNotifications: boolean("whatsappNotifications").default(true).notNull(),
  pushNotifications: boolean("pushNotifications").default(true).notNull(),
  notifyNewCustomer: boolean("notifyNewCustomer").default(true).notNull(),
  notifyNewDebt: boolean("notifyNewDebt").default(true).notNull(),
  notifyOverdueDebt: boolean("notifyOverdueDebt").default(true).notNull(),
  notifyPaymentReceived: boolean("notifyPaymentReceived").default(true).notNull(),
  notifyMessageReceived: boolean("notifyMessageReceived").default(true).notNull(),
  notifyScheduledMessage: boolean("notifyScheduledMessage").default(false).notNull(),
  quietHoursStart: varchar("quietHoursStart", { length: 5 }), // HH:mm
  quietHoursEnd: varchar("quietHoursEnd", { length: 5 }), // HH:mm
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_notificationPreferences_userId").on(table.userId),
}));

export type NotificationPreference = typeof notificationPreferences.$inferSelect;
export type InsertNotificationPreference = typeof notificationPreferences.$inferInsert;

// ============ MÓDULO DE PAGAMENTOS STRIPE ============

export const stripeProducts = mysqlTable("stripeProducts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  stripeProductId: varchar("stripeProductId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: varchar("imageUrl", { length: 500 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_stripeProducts_userId").on(table.userId),
  stripeProductIdIdx: index("idx_stripeProducts_stripeProductId").on(table.stripeProductId),
}));

export type StripeProduct = typeof stripeProducts.$inferSelect;
export type InsertStripeProduct = typeof stripeProducts.$inferInsert;

export const stripePrices = mysqlTable("stripePrices", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  stripePriceId: varchar("stripePriceId", { length: 255 }).notNull().unique(),
  stripeProductId: varchar("stripeProductId", { length: 255 }).notNull(),
  amount: int("amount").notNull(), // em centavos
  currency: varchar("currency", { length: 3 }).default("usd").notNull(),
  interval: mysqlEnum("interval", ["one_time", "month", "year"]).notNull(),
  intervalCount: int("intervalCount").default(1).notNull(),
  trialDays: int("trialDays"),
  description: text("description"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_stripePrices_userId").on(table.userId),
  stripePriceIdIdx: index("idx_stripePrices_stripePriceId").on(table.stripePriceId),
}));

export type StripePrice = typeof stripePrices.$inferSelect;
export type InsertStripePrice = typeof stripePrices.$inferInsert;

export const stripeCustomers = mysqlTable("stripeCustomers", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 320 }).notNull(),
  name: varchar("name", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_stripeCustomers_userId").on(table.userId),
  stripeCustomerIdIdx: index("idx_stripeCustomers_stripeCustomerId").on(table.stripeCustomerId),
}));

export type StripeCustomer = typeof stripeCustomers.$inferSelect;
export type InsertStripeCustomer = typeof stripeCustomers.$inferInsert;

export const stripeSubscriptions = mysqlTable("stripeSubscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }).notNull().unique(),
  stripePriceId: varchar("stripePriceId", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["active", "past_due", "unpaid", "canceled", "incomplete", "incomplete_expired"]).notNull(),
  currentPeriodStart: timestamp("currentPeriodStart"),
  currentPeriodEnd: timestamp("currentPeriodEnd"),
  canceledAt: timestamp("canceledAt"),
  cancelAtPeriodEnd: boolean("cancelAtPeriodEnd").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_stripeSubscriptions_userId").on(table.userId),
  stripeSubscriptionIdIdx: index("idx_stripeSubscriptions_stripeSubscriptionId").on(table.stripeSubscriptionId),
  statusIdx: index("idx_stripeSubscriptions_status").on(table.status),
}));

export type StripeSubscription = typeof stripeSubscriptions.$inferSelect;
export type InsertStripeSubscription = typeof stripeSubscriptions.$inferInsert;

export const stripeInvoices = mysqlTable("stripeInvoices", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  stripeInvoiceId: varchar("stripeInvoiceId", { length: 255 }).notNull().unique(),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
  amount: int("amount").notNull(), // em centavos
  currency: varchar("currency", { length: 3 }).default("usd").notNull(),
  status: mysqlEnum("status", ["draft", "open", "paid", "uncollectible", "void"]).notNull(),
  paidAt: timestamp("paidAt"),
  dueDate: timestamp("dueDate"),
  invoiceUrl: varchar("invoiceUrl", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_stripeInvoices_userId").on(table.userId),
  stripeInvoiceIdIdx: index("idx_stripeInvoices_stripeInvoiceId").on(table.stripeInvoiceId),
  statusIdx: index("idx_stripeInvoices_status").on(table.status),
}));

export type StripeInvoice = typeof stripeInvoices.$inferSelect;
export type InsertStripeInvoice = typeof stripeInvoices.$inferInsert;

export const stripePayments = mysqlTable("stripePayments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }).notNull().unique(),
  stripePriceId: varchar("stripePriceId", { length: 255 }),
  amount: int("amount").notNull(), // em centavos
  currency: varchar("currency", { length: 3 }).default("usd").notNull(),
  status: mysqlEnum("status", ["requires_payment_method", "requires_confirmation", "requires_action", "processing", "requires_capture", "canceled", "succeeded"]).notNull(),
  receiptUrl: varchar("receiptUrl", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_stripePayments_userId").on(table.userId),
  stripePaymentIntentIdIdx: index("idx_stripePayments_stripePaymentIntentId").on(table.stripePaymentIntentId),
  statusIdx: index("idx_stripePayments_status").on(table.status),
}));

export type StripePayment = typeof stripePayments.$inferSelect;
export type InsertStripePayment = typeof stripePayments.$inferInsert;

// ============ MÓDULO DE AUDITORIA ============

export const auditLogs = mysqlTable("auditLogs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 255 }).notNull(),
  entityType: varchar("entityType", { length: 100 }).notNull(), // customer, debt, message, etc
  entityId: int("entityId"),
  changes: text("changes"), // JSON com as mudanças
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_auditLogs_userId").on(table.userId),
  createdAtIdx: index("idx_auditLogs_createdAt").on(table.createdAt),
}));

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

// ============ MÓDULO DE FEEDBACK ============

export const feedbacks = mysqlTable("feedbacks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // ID do usuário que enviou o feedback
  subject: varchar("subject", { length: 255 }).notNull(),
  message: text("message").notNull(),
  category: mysqlEnum("category", ["bug", "feature_request", "improvement", "complaint", "praise", "other"]).default("other").notNull(),
  status: mysqlEnum("status", ["new", "read", "in_progress", "resolved", "closed"]).default("new").notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high", "urgent"]).default("medium").notNull(),
  attachmentUrl: varchar("attachmentUrl", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  readAt: timestamp("readAt"),
  resolvedAt: timestamp("resolvedAt"),
}, (table) => ({
  userIdIdx: index("idx_feedbacks_userId").on(table.userId),
  statusIdx: index("idx_feedbacks_status").on(table.status),
  createdAtIdx: index("idx_feedbacks_createdAt").on(table.createdAt),
}));

export type Feedback = typeof feedbacks.$inferSelect;
export type InsertFeedback = typeof feedbacks.$inferInsert;

export const feedbackResponses = mysqlTable("feedbackResponses", {
  id: int("id").autoincrement().primaryKey(),
  feedbackId: int("feedbackId").notNull(),
  adminId: int("adminId").notNull(), // ID do admin que respondeu
  message: text("message").notNull(),
  isInternal: boolean("isInternal").default(false).notNull(), // Se é apenas para admin ler
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  feedbackIdIdx: index("idx_feedbackResponses_feedbackId").on(table.feedbackId),
  adminIdIdx: index("idx_feedbackResponses_adminId").on(table.adminId),
}));

export type FeedbackResponse = typeof feedbackResponses.$inferSelect;
export type InsertFeedbackResponse = typeof feedbackResponses.$inferInsert;


// ============ MÓDULO DE SESSÕES ATIVAS ============

export const activeSessions = mysqlTable("activeSessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // ID do usuário
  sessionToken: varchar("sessionToken", { length: 255 }).notNull().unique(),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  lastActivityAt: timestamp("lastActivityAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
}, (table) => ({
  userIdIdx: index("idx_activeSessions_userId").on(table.userId),
  sessionTokenIdx: index("idx_activeSessions_sessionToken").on(table.sessionToken),
  expiresAtIdx: index("idx_activeSessions_expiresAt").on(table.expiresAt),
}));

export type ActiveSession = typeof activeSessions.$inferSelect;
export type InsertActiveSession = typeof activeSessions.$inferInsert;


// ============ MÓDULO DE AUTOMAÇÃO RECORRENTE ============

export const automationRules = mysqlTable("automationRules", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  triggerType: mysqlEnum("triggerType", [
    "days_before_due",
    "days_after_due",
    "on_payment",
    "on_customer_created",
    "on_debt_created",
    "custom_date"
  ]).notNull(),
  triggerDays: int("triggerDays"), // Número de dias antes/depois do vencimento
  messageTemplateId: int("messageTemplateId").notNull(),
  messageType: mysqlEnum("messageType", ["whatsapp", "email", "both"]).default("whatsapp").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  applyToAllCustomers: boolean("applyToAllCustomers").default(true).notNull(),
  customerFilter: text("customerFilter"), // JSON com filtros (status, tags, etc)
  maxRetries: int("maxRetries").default(3).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_automationRules_userId").on(table.userId),
  triggerTypeIdx: index("idx_automationRules_triggerType").on(table.triggerType),
}));

export type AutomationRule = typeof automationRules.$inferSelect;
export type InsertAutomationRule = typeof automationRules.$inferInsert;

export const automationExecutions = mysqlTable("automationExecutions", {
  id: int("id").autoincrement().primaryKey(),
  automationRuleId: int("automationRuleId").notNull(),
  debtId: int("debtId").notNull(),
  customerId: int("customerId").notNull(),
  scheduledMessageId: int("scheduledMessageId"),
  executedAt: timestamp("executedAt"),
  status: mysqlEnum("status", ["pending", "executed", "skipped", "failed"]).default("pending").notNull(),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  automationRuleIdIdx: index("idx_automationExecutions_automationRuleId").on(table.automationRuleId),
  debtIdIdx: index("idx_automationExecutions_debtId").on(table.debtId),
  statusIdx: index("idx_automationExecutions_status").on(table.status),
}));

export type AutomationExecution = typeof automationExecutions.$inferSelect;
export type InsertAutomationExecution = typeof automationExecutions.$inferInsert;


// ============ MÓDULO DE WEBHOOKS PARA AUTOMAÇÕES ============

export const webhookConfigs = mysqlTable("webhookConfigs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  url: varchar("url", { length: 2048 }).notNull(),
  secret: varchar("secret", { length: 255 }).notNull(),
  eventTypes: text("eventTypes").notNull(), // JSON array: ["payment", "due_date", "customer_created"]
  isActive: boolean("isActive").default(true).notNull(),
  retryCount: int("retryCount").default(3).notNull(),
  retryDelay: int("retryDelay").default(300).notNull(), // segundos
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_webhookConfigs_userId").on(table.userId),
}));

export type WebhookConfig = typeof webhookConfigs.$inferSelect;
export type InsertWebhookConfig = typeof webhookConfigs.$inferInsert;

export const webhookLogs = mysqlTable("webhookLogs", {
  id: int("id").autoincrement().primaryKey(),
  webhookConfigId: int("webhookConfigId").notNull(),
  eventType: varchar("eventType", { length: 100 }).notNull(),
  payload: text("payload").notNull(), // JSON com dados do evento
  statusCode: int("statusCode"),
  responseBody: text("responseBody"),
  errorMessage: text("errorMessage"),
  retryAttempt: int("retryAttempt").default(0).notNull(),
  nextRetryAt: timestamp("nextRetryAt"),
  status: mysqlEnum("status", ["pending", "success", "failed", "retrying"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  webhookConfigIdIdx: index("idx_webhookLogs_webhookConfigId").on(table.webhookConfigId),
  statusIdx: index("idx_webhookLogs_status").on(table.status),
  createdAtIdx: index("idx_webhookLogs_createdAt").on(table.createdAt),
}));

export type WebhookLog = typeof webhookLogs.$inferSelect;
export type InsertWebhookLog = typeof webhookLogs.$inferInsert;

// ============ MÓDULO DE PERFORMANCE DE AUTOMAÇÕES ============

export const automationMetrics = mysqlTable("automationMetrics", {
  id: int("id").autoincrement().primaryKey(),
  automationRuleId: int("automationRuleId").notNull(),
  totalExecutions: int("totalExecutions").default(0).notNull(),
  successfulExecutions: int("successfulExecutions").default(0).notNull(),
  failedExecutions: int("failedExecutions").default(0).notNull(),
  skippedExecutions: int("skippedExecutions").default(0).notNull(),
  averageExecutionTime: int("averageExecutionTime").default(0).notNull(), // milliseconds
  lastExecutedAt: timestamp("lastExecutedAt"),
  successRate: int("successRate").default(0).notNull(), // percentage (0-100)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  automationRuleIdIdx: index("idx_automationMetrics_automationRuleId").on(table.automationRuleId),
}));

export type AutomationMetric = typeof automationMetrics.$inferSelect;
export type InsertAutomationMetric = typeof automationMetrics.$inferInsert;

// ============ MÓDULO DE VARIÁVEIS DE TEMPLATES ============

export const templateVariables = mysqlTable("templateVariables", {
  id: int("id").autoincrement().primaryKey(),
  messageTemplateId: int("messageTemplateId").notNull(),
  variableName: varchar("variableName", { length: 100 }).notNull(),
  variableKey: varchar("variableKey", { length: 100 }).notNull(), // {{variableKey}}
  description: text("description"),
  dataType: mysqlEnum("dataType", ["string", "number", "date", "currency"]).default("string").notNull(),
  defaultValue: varchar("defaultValue", { length: 500 }),
  isRequired: boolean("isRequired").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  messageTemplateIdIdx: index("idx_templateVariables_messageTemplateId").on(table.messageTemplateId),
}));

export type TemplateVariable = typeof templateVariables.$inferSelect;
export type InsertTemplateVariable = typeof templateVariables.$inferInsert;


// ============ MÓDULO DE INTEGRAÇÃO WHATSAPP ============
export const whatsappConfigs = mysqlTable("whatsappConfigs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  phoneNumberId: varchar("phoneNumberId", { length: 255 }).notNull().unique(),
  accessToken: varchar("accessToken", { length: 500 }).notNull(),
  businessAccountId: varchar("businessAccountId", { length: 255 }).notNull(),
  phoneNumber: varchar("phoneNumber", { length: 20 }).notNull(),
  displayName: varchar("displayName", { length: 255 }).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  webhookVerifyToken: varchar("webhookVerifyToken", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_whatsappConfigs_userId").on(table.userId),
}));
export type WhatsappConfig = typeof whatsappConfigs.$inferSelect;
export type InsertWhatsappConfig = typeof whatsappConfigs.$inferInsert;

export const whatsappMessages = mysqlTable("whatsappMessages", {
  id: int("id").autoincrement().primaryKey(),
  whatsappConfigId: int("whatsappConfigId").notNull(),
  scheduledMessageId: int("scheduledMessageId"),
  recipientPhone: varchar("recipientPhone", { length: 20 }).notNull(),
  messageBody: text("messageBody").notNull(),
  messageType: mysqlEnum("messageType", ["text", "template", "media"]).default("text").notNull(),
  waMessageId: varchar("waMessageId", { length: 255 }),
  status: mysqlEnum("status", ["pending", "sent", "delivered", "read", "failed"]).default("pending").notNull(),
  errorMessage: text("errorMessage"),
  sentAt: timestamp("sentAt"),
  deliveredAt: timestamp("deliveredAt"),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  whatsappConfigIdIdx: index("idx_whatsappMessages_whatsappConfigId").on(table.whatsappConfigId),
  statusIdx: index("idx_whatsappMessages_status").on(table.status),
  recipientPhoneIdx: index("idx_whatsappMessages_recipientPhone").on(table.recipientPhone),
}));
export type WhatsappMessage = typeof whatsappMessages.$inferSelect;
export type InsertWhatsappMessage = typeof whatsappMessages.$inferInsert;

// ============ MÓDULO DE ANÁLISE DE CONVERSÃO ============
export const conversionMetrics = mysqlTable("conversionMetrics", {
  id: int("id").autoincrement().primaryKey(),
  automationRuleId: int("automationRuleId"),
  messageTemplateId: int("messageTemplateId"),
  totalSent: int("totalSent").default(0).notNull(),
  totalDelivered: int("totalDelivered").default(0).notNull(),
  totalRead: int("totalRead").default(0).notNull(),
  totalResponded: int("totalResponded").default(0).notNull(),
  totalPaid: int("totalPaid").default(0).notNull(),
  totalRevenue: int("totalRevenue").default(0).notNull(), // em centavos
  conversionRate: int("conversionRate").default(0).notNull(), // percentual * 100
  responseRate: int("responseRate").default(0).notNull(), // percentual * 100
  roi: int("roi").default(0).notNull(), // percentual * 100
  periodStart: timestamp("periodStart").notNull(),
  periodEnd: timestamp("periodEnd").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  automationRuleIdIdx: index("idx_conversionMetrics_automationRuleId").on(table.automationRuleId),
  messageTemplateIdIdx: index("idx_conversionMetrics_messageTemplateId").on(table.messageTemplateId),
  periodIdx: index("idx_conversionMetrics_period").on(table.periodStart, table.periodEnd),
}));
export type ConversionMetric = typeof conversionMetrics.$inferSelect;
export type InsertConversionMetric = typeof conversionMetrics.$inferInsert;

// ============ MÓDULO DE A/B TESTING ============
export const abTests = mysqlTable("abTests", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  templateAId: int("templateAId").notNull(),
  templateBId: int("templateBId").notNull(),
  status: mysqlEnum("status", ["running", "paused", "completed", "archived"]).default("running").notNull(),
  splitPercentage: int("splitPercentage").default(50).notNull(), // 0-100, percentual para template A
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate"),
  winnerTemplateId: int("winnerTemplateId"),
  pValue: int("pValue"), // p-value * 10000 para armazenar como inteiro
  confidence: int("confidence").default(0).notNull(), // percentual * 100
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_abTests_userId").on(table.userId),
  statusIdx: index("idx_abTests_status").on(table.status),
}));
export type AbTest = typeof abTests.$inferSelect;
export type InsertAbTest = typeof abTests.$inferInsert;

export const abTestResults = mysqlTable("abTestResults", {
  id: int("id").autoincrement().primaryKey(),
  abTestId: int("abTestId").notNull(),
  templateId: int("templateId").notNull(),
  totalSent: int("totalSent").default(0).notNull(),
  totalDelivered: int("totalDelivered").default(0).notNull(),
  totalRead: int("totalRead").default(0).notNull(),
  totalResponded: int("totalResponded").default(0).notNull(),
  totalPaid: int("totalPaid").default(0).notNull(),
  totalRevenue: int("totalRevenue").default(0).notNull(), // em centavos
  conversionRate: int("conversionRate").default(0).notNull(), // percentual * 100
  responseRate: int("responseRate").default(0).notNull(), // percentual * 100
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  abTestIdIdx: index("idx_abTestResults_abTestId").on(table.abTestId),
  templateIdIdx: index("idx_abTestResults_templateId").on(table.templateId),
}));
export type AbTestResult = typeof abTestResults.$inferSelect;
export type InsertAbTestResult = typeof abTestResults.$inferInsert;


// ============ MÓDULO DE NOTIFICAÇÕES ============

export const testNotifications = mysqlTable("testNotifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  abTestId: int("abTestId").notNull(),
  type: mysqlEnum("type", ["test_started", "test_completed", "winner_identified", "significance_reached"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_testNotifications_userId").on(table.userId),
  abTestIdIdx: index("idx_testNotifications_abTestId").on(table.abTestId),
  isReadIdx: index("idx_testNotifications_isRead").on(table.isRead),
}));

export type TestNotification = typeof testNotifications.$inferSelect;
export type InsertTestNotification = typeof testNotifications.$inferInsert;

// ============ MÓDULO DE EMAIL ============

export const emailConfigs = mysqlTable("emailConfigs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  smtpHost: varchar("smtpHost", { length: 255 }).notNull(),
  smtpPort: int("smtpPort").notNull(),
  smtpUser: varchar("smtpUser", { length: 255 }).notNull(),
  smtpPassword: text("smtpPassword").notNull(),
  fromEmail: varchar("fromEmail", { length: 320 }).notNull(),
  fromName: varchar("fromName", { length: 255 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_emailConfigs_userId").on(table.userId),
}));

export type EmailConfig = typeof emailConfigs.$inferSelect;
export type InsertEmailConfig = typeof emailConfigs.$inferInsert;

export const emailMessages = mysqlTable("emailMessages", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  customerId: int("customerId"),
  subject: varchar("subject", { length: 255 }).notNull(),
  body: text("body").notNull(),
  recipientEmail: varchar("recipientEmail", { length: 320 }).notNull(),
  status: mysqlEnum("status", ["pending", "sent", "failed", "bounced"]).default("pending").notNull(),
  sentAt: timestamp("sentAt"),
  failureReason: text("failureReason"),
  messageType: mysqlEnum("messageType", ["manual", "automated", "template"]).default("manual").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_emailMessages_userId").on(table.userId),
  customerIdIdx: index("idx_emailMessages_customerId").on(table.customerId),
  statusIdx: index("idx_emailMessages_status").on(table.status),
}));

export type EmailMessage = typeof emailMessages.$inferSelect;
export type InsertEmailMessage = typeof emailMessages.$inferInsert;

// ============ MÓDULO DE SEGMENTAÇÃO ============

export const customerSegments = mysqlTable("customerSegments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  rules: text("rules").notNull(), // JSON com regras de filtro
  customerCount: int("customerCount").default(0).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_customerSegments_userId").on(table.userId),
  isActiveIdx: index("idx_customerSegments_isActive").on(table.isActive),
}));

export type CustomerSegment = typeof customerSegments.$inferSelect;
export type InsertCustomerSegment = typeof customerSegments.$inferInsert;

export const segmentMembers = mysqlTable("segmentMembers", {
  id: int("id").autoincrement().primaryKey(),
  segmentId: int("segmentId").notNull(),
  customerId: int("customerId").notNull(),
  addedAt: timestamp("addedAt").defaultNow().notNull(),
}, (table) => ({
  segmentIdIdx: index("idx_segmentMembers_segmentId").on(table.segmentId),
  customerIdIdx: index("idx_segmentMembers_customerId").on(table.customerId),
  uniqueSegmentCustomer: index("idx_segmentMembers_unique").on(table.segmentId, table.customerId),
}));

export type SegmentMember = typeof segmentMembers.$inferSelect;
export type InsertSegmentMember = typeof segmentMembers.$inferInsert;


// ============ MÓDULO DE SMS (TWILIO) ============

export const twilioConfigs = mysqlTable("twilioConfigs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  accountSid: varchar("accountSid", { length: 255 }).notNull(),
  authToken: text("authToken").notNull(),
  phoneNumber: varchar("phoneNumber", { length: 20 }).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  isVerified: boolean("isVerified").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_twilioConfigs_userId").on(table.userId),
}));

export type TwilioConfig = typeof twilioConfigs.$inferSelect;
export type InsertTwilioConfig = typeof twilioConfigs.$inferInsert;

export const smsMessages = mysqlTable("smsMessages", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  customerId: int("customerId"),
  phoneNumber: varchar("phoneNumber", { length: 20 }).notNull(),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["pending", "sent", "failed", "delivered", "bounced"]).default("pending").notNull(),
  twilioSid: varchar("twilioSid", { length: 255 }),
  errorMessage: text("errorMessage"),
  sentAt: timestamp("sentAt"),
  deliveredAt: timestamp("deliveredAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_smsMessages_userId").on(table.userId),
  customerIdIdx: index("idx_smsMessages_customerId").on(table.customerId),
  statusIdx: index("idx_smsMessages_status").on(table.status),
  createdAtIdx: index("idx_smsMessages_createdAt").on(table.createdAt),
}));

export type SmsMessage = typeof smsMessages.$inferSelect;
export type InsertSmsMessage = typeof smsMessages.$inferInsert;

// ============ MÓDULO DE LOGS DE COMUNICAÇÃO ============

export const communicationLogs = mysqlTable("communicationLogs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  customerId: int("customerId"),
  type: mysqlEnum("type", ["whatsapp", "email", "sms"]).notNull(),
  status: mysqlEnum("status", ["pending", "sent", "failed", "delivered", "bounced"]).default("pending").notNull(),
  message: text("message").notNull(),
  recipient: varchar("recipient", { length: 255 }).notNull(),
  externalId: varchar("externalId", { length: 255 }),
  errorMessage: text("errorMessage"),
  sentAt: timestamp("sentAt"),
  deliveredAt: timestamp("deliveredAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_communicationLogs_userId").on(table.userId),
  customerIdIdx: index("idx_communicationLogs_customerId").on(table.customerId),
  typeIdx: index("idx_communicationLogs_type").on(table.type),
  statusIdx: index("idx_communicationLogs_status").on(table.status),
  createdAtIdx: index("idx_communicationLogs_createdAt").on(table.createdAt),
}));

export type CommunicationLog = typeof communicationLogs.$inferSelect;
export type InsertCommunicationLog = typeof communicationLogs.$inferInsert;

// ============ MÓDULO DE VALIDAÇÃO DE EMAIL ============

export const emailValidations = mysqlTable("emailValidations", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  isValid: boolean("isValid").default(true).notNull(),
  isDisposable: boolean("isDisposable").default(false).notNull(),
  isBounced: boolean("isBounced").default(false).notNull(),
  bounceReason: varchar("bounceReason", { length: 255 }),
  lastValidatedAt: timestamp("lastValidatedAt"),
  lastBounceAt: timestamp("lastBounceAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  emailIdx: index("idx_emailValidations_email").on(table.email),
  isValidIdx: index("idx_emailValidations_isValid").on(table.isValid),
  isDisposableIdx: index("idx_emailValidations_isDisposable").on(table.isDisposable),
  isBouncedIdx: index("idx_emailValidations_isBounced").on(table.isBounced),
}));

export type EmailValidation = typeof emailValidations.$inferSelect;
export type InsertEmailValidation = typeof emailValidations.$inferInsert;


// ============ MÓDULO DE CHATBOT COM IA ============

export const chatbotConfigs = mysqlTable("chatbotConfigs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  isEnabled: boolean("isEnabled").default(true).notNull(),
  systemPrompt: text("systemPrompt").notNull(),
  model: varchar("model", { length: 50 }).default("gpt-4").notNull(),
  temperature: int("temperature").default(7).notNull(), // 0-10 scale
  maxTokens: int("maxTokens").default(500).notNull(),
  respondToWhatsapp: boolean("respondToWhatsapp").default(true).notNull(),
  respondToEmail: boolean("respondToEmail").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_chatbotConfigs_userId").on(table.userId),
}));

export type ChatbotConfig = typeof chatbotConfigs.$inferSelect;
export type InsertChatbotConfig = typeof chatbotConfigs.$inferInsert;

export const chatbotConversations = mysqlTable("chatbotConversations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  customerId: int("customerId").notNull(),
  channel: mysqlEnum("channel", ["whatsapp", "email", "sms"]).notNull(),
  status: mysqlEnum("status", ["active", "closed", "escalated"]).default("active").notNull(),
  messageCount: int("messageCount").default(0).notNull(),
  lastMessageAt: timestamp("lastMessageAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_chatbotConversations_userId").on(table.userId),
  customerIdIdx: index("idx_chatbotConversations_customerId").on(table.customerId),
  statusIdx: index("idx_chatbotConversations_status").on(table.status),
}));

export type ChatbotConversation = typeof chatbotConversations.$inferSelect;
export type InsertChatbotConversation = typeof chatbotConversations.$inferInsert;

export const chatbotMessages = mysqlTable("chatbotMessages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  content: text("content").notNull(),
  tokens: int("tokens").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  conversationIdIdx: index("idx_chatbotMessages_conversationId").on(table.conversationId),
  roleIdx: index("idx_chatbotMessages_role").on(table.role),
}));

export type ChatbotMessage = typeof chatbotMessages.$inferSelect;
export type InsertChatbotMessage = typeof chatbotMessages.$inferInsert;

// ============ MÓDULO DE AGENDAMENTO INTELIGENTE ============

export const smartScheduleConfigs = mysqlTable("smartScheduleConfigs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  isEnabled: boolean("isEnabled").default(true).notNull(),
  optimizeByResponseRate: boolean("optimizeByResponseRate").default(true).notNull(),
  preferredHours: varchar("preferredHours", { length: 255 }).default("09:00-18:00").notNull(), // JSON array
  timezone: varchar("timezone", { length: 50 }).default("America/Sao_Paulo").notNull(),
  minHoursBetweenMessages: int("minHoursBetweenMessages").default(24).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_smartScheduleConfigs_userId").on(table.userId),
}));

export type SmartScheduleConfig = typeof smartScheduleConfigs.$inferSelect;
export type InsertSmartScheduleConfig = typeof smartScheduleConfigs.$inferInsert;

export const customerResponseMetrics = mysqlTable("customerResponseMetrics", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  customerId: int("customerId").notNull(),
  totalMessagesSent: int("totalMessagesSent").default(0).notNull(),
  totalMessagesReceived: int("totalMessagesReceived").default(0).notNull(),
  averageResponseTimeMinutes: int("averageResponseTimeMinutes").default(0).notNull(),
  bestResponseHour: int("bestResponseHour"), // 0-23
  responseRatePercent: int("responseRatePercent").default(0).notNull(),
  lastUpdatedAt: timestamp("lastUpdatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_customerResponseMetrics_userId").on(table.userId),
  customerIdIdx: index("idx_customerResponseMetrics_customerId").on(table.customerId),
}));

export type CustomerResponseMetrics = typeof customerResponseMetrics.$inferSelect;
export type InsertCustomerResponseMetrics = typeof customerResponseMetrics.$inferInsert;

// ============ MÓDULO DE RESPOSTA AUTOMÁTICA INTELIGENTE ============

export const autoResponseRules = mysqlTable("autoResponseRules", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  keywords: text("keywords").notNull(), // JSON array de palavras-chave
  action: mysqlEnum("action", ["mark_paid", "send_message", "create_task", "escalate"]).notNull(),
  actionValue: text("actionValue"), // JSON com dados da ação
  isActive: boolean("isActive").default(true).notNull(),
  priority: int("priority").default(1).notNull(), // 1-10, maior = mais importante
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_autoResponseRules_userId").on(table.userId),
  isActiveIdx: index("idx_autoResponseRules_isActive").on(table.isActive),
}));

export type AutoResponseRule = typeof autoResponseRules.$inferSelect;
export type InsertAutoResponseRule = typeof autoResponseRules.$inferInsert;

export const autoResponseExecutions = mysqlTable("autoResponseExecutions", {
  id: int("id").autoincrement().primaryKey(),
  ruleId: int("ruleId").notNull(),
  conversationId: int("conversationId").notNull(),
  messageId: int("messageId").notNull(),
  matchedKeywords: text("matchedKeywords").notNull(), // JSON array
  actionExecuted: boolean("actionExecuted").default(false).notNull(),
  result: text("result"), // JSON com resultado da ação
  executedAt: timestamp("executedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  ruleIdIdx: index("idx_autoResponseExecutions_ruleId").on(table.ruleId),
  conversationIdIdx: index("idx_autoResponseExecutions_conversationId").on(table.conversationId),
  actionExecutedIdx: index("idx_autoResponseExecutions_actionExecuted").on(table.actionExecuted),
}));

export type AutoResponseExecution = typeof autoResponseExecutions.$inferSelect;
export type InsertAutoResponseExecution = typeof autoResponseExecutions.$inferInsert;


// ============ MÓDULO DE NOTIFICAÇÕES DE ATRASO ============

export const delayedNotificationConfigs = mysqlTable("delayedNotificationConfigs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  isEnabled: boolean("isEnabled").default(false).notNull(), // Desativado por padrão
  delayDays: int("delayDays").default(7).notNull(), // Notificar após X dias de atraso
  notificationType: mysqlEnum("notificationType", ["dashboard", "email", "both"]).default("dashboard").notNull(),
  sendToEmail: boolean("sendToEmail").default(false).notNull(),
  emailAddress: varchar("emailAddress", { length: 320 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_delayedNotificationConfigs_userId").on(table.userId),
}));

export type DelayedNotificationConfig = typeof delayedNotificationConfigs.$inferSelect;
export type InsertDelayedNotificationConfig = typeof delayedNotificationConfigs.$inferInsert;

export const delayedNotifications = mysqlTable("delayedNotifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  debtId: int("debtId").notNull(),
  customerId: int("customerId").notNull(),
  daysOverdue: int("daysOverdue").notNull(), // Quantos dias em atraso
  notificationStatus: mysqlEnum("notificationStatus", ["pending", "sent", "read", "dismissed"]).default("pending").notNull(),
  notificationType: mysqlEnum("notificationType", ["dashboard", "email", "both"]).default("dashboard").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  debtAmount: int("debtAmount").notNull(), // em centavos
  customerName: varchar("customerName", { length: 255 }).notNull(),
  customerPhone: varchar("customerPhone", { length: 20 }),
  dueDate: timestamp("dueDate").notNull(),
  readAt: timestamp("readAt"),
  sentAt: timestamp("sentAt"),
  emailSentAt: timestamp("emailSentAt"),
  dismissedAt: timestamp("dismissedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_delayedNotifications_userId").on(table.userId),
  debtIdIdx: index("idx_delayedNotifications_debtId").on(table.debtId),
  customerIdIdx: index("idx_delayedNotifications_customerId").on(table.customerId),
  notificationStatusIdx: index("idx_delayedNotifications_notificationStatus").on(table.notificationStatus),
  createdAtIdx: index("idx_delayedNotifications_createdAt").on(table.createdAt),
}));

export type DelayedNotification = typeof delayedNotifications.$inferSelect;
export type InsertDelayedNotification = typeof delayedNotifications.$inferInsert;


// ============ MÓDULO DE TEMPLATES SMS ============

export const smsTemplates = mysqlTable("smsTemplates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  content: text("content").notNull(),
  templateType: mysqlEnum("templateType", [
    "first_notification",
    "second_notification",
    "expiration_warning",
    "payment_confirmation",
    "custom",
  ]).default("custom").notNull(),
  variables: text("variables"), // JSON string with available variables
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_smsTemplates_userId").on(table.userId),
  templateTypeIdx: index("idx_smsTemplates_templateType").on(table.templateType),
  isActiveIdx: index("idx_smsTemplates_isActive").on(table.isActive),
}));

export type SmsTemplate = typeof smsTemplates.$inferSelect;
export type InsertSmsTemplate = typeof smsTemplates.$inferInsert;

// ============ MÓDULO DE LOGS DE WEBHOOKS TWILIO ============

export const twilioWebhookLogs = mysqlTable("twilioWebhookLogs", {
  id: int("id").autoincrement().primaryKey(),
  smsMessageId: int("smsMessageId"),
  messageStatus: varchar("messageStatus", { length: 50 }), // sent, delivered, failed, read, undelivered
  twilioSid: varchar("twilioSid", { length: 255 }),
  errorCode: varchar("errorCode", { length: 50 }),
  errorMessage: text("errorMessage"),
  rawPayload: text("rawPayload"), // JSON string with full webhook payload
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  smsMessageIdIdx: index("idx_twilioWebhookLogs_smsMessageId").on(table.smsMessageId),
  messageStatusIdx: index("idx_twilioWebhookLogs_messageStatus").on(table.messageStatus),
  createdAtIdx: index("idx_twilioWebhookLogs_createdAt").on(table.createdAt),
}));

export type TwilioWebhookLog = typeof twilioWebhookLogs.$inferSelect;
export type InsertTwilioWebhookLog = typeof twilioWebhookLogs.$inferInsert;

// ============ MÓDULO DE LEADS FAVORITOS ============
export const favoritedLeads = mysqlTable("favoritedLeads", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  leadName: varchar("leadName", { length: 255 }).notNull(),
  leadCompany: varchar("leadCompany", { length: 255 }),
  leadEmail: varchar("leadEmail", { length: 320 }),
  leadPhone: varchar("leadPhone", { length: 20 }),
  leadInstagram: varchar("leadInstagram", { length: 255 }),
  leadState: varchar("leadState", { length: 2 }).notNull(),
  leadRelevanceScore: decimal("leadRelevanceScore", { precision: 3, scale: 2 }).default("0"),
  notes: text("notes"), // Notas do usuário sobre o lead
  contactedAt: timestamp("contactedAt"), // Última vez que contatou
  status: mysqlEnum("status", ["new", "contacted", "interested", "negotiating", "closed", "rejected"]).default("new").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_favoritedLeads_userId").on(table.userId),
  statusIdx: index("idx_favoritedLeads_status").on(table.status),
  createdAtIdx: index("idx_favoritedLeads_createdAt").on(table.createdAt),
}));

export type FavoritedLead = typeof favoritedLeads.$inferSelect;
export type InsertFavoritedLead = typeof favoritedLeads.$inferInsert;

// ============ MÓDULO DE HISTÓRICO DE BUSCAS ============
export const searchHistory = mysqlTable("searchHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  searchQuery: text("searchQuery").notNull(),
  selectedState: varchar("selectedState", { length: 2 }),
  filters: text("filters"), // JSON string com filtros aplicados
  resultsCount: int("resultsCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_searchHistory_userId").on(table.userId),
  createdAtIdx: index("idx_searchHistory_createdAt").on(table.createdAt),
}));

export type SearchHistory = typeof searchHistory.$inferSelect;
export type InsertSearchHistory = typeof searchHistory.$inferInsert;


// ============ MÓDULO DE NOTIFICAÇÕES DE SISTEMA ============

export const systemNotifications = mysqlTable("systemNotifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // ID do usuário padrão que receberá a notificação
  title: varchar("title", { length: 255 }).notNull(), // Título da notificação
  message: text("message").notNull(), // Conteúdo da notificação
  type: mysqlEnum("type", ["info", "success", "warning", "error", "update"]).default("info").notNull(), // Tipo de notificação
  icon: varchar("icon", { length: 100 }), // Ícone da notificação (ex: "bell", "check", "alert")
  actionUrl: varchar("actionUrl", { length: 500 }), // URL para ação (ex: link para página específica)
  actionLabel: varchar("actionLabel", { length: 100 }), // Texto do botão de ação
  isRead: boolean("isRead").default(false).notNull(), // Se o usuário já leu a notificação
  readAt: timestamp("readAt"), // Data/hora que foi lida
  expiresAt: timestamp("expiresAt"), // Data/hora de expiração da notificação
  createdBy: int("createdBy"), // ID do admin que enviou
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_systemNotifications_userId").on(table.userId),
  isReadIdx: index("idx_systemNotifications_isRead").on(table.isRead),
  createdAtIdx: index("idx_systemNotifications_createdAt").on(table.createdAt),
  expiresAtIdx: index("idx_systemNotifications_expiresAt").on(table.expiresAt),
}));

export type SystemNotification = typeof systemNotifications.$inferSelect;
export type InsertSystemNotification = typeof systemNotifications.$inferInsert;
