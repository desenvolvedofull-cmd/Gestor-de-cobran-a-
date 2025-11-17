import { and, desc, eq, lte, lt, or, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import bcrypt from "bcrypt";
import {
  InsertUser,
  users,
  InsertAdmin,
  admins,
  InsertSystemUser,
  systemUsers,
  InsertCustomer,
  customers,
  InsertDebt,
  debts,
  InsertMessageTemplate,
  messageTemplates,
  InsertCollectionRule,
  collectionRules,
  InsertScheduledMessage,
  scheduledMessages,
  InsertMessage,
  messages,
  InsertPaymentLink,
  paymentLinks,
  InsertUserConfig,
  userConfigs,
  InsertAuditLog,
  auditLogs,
  InsertNotification,
  notifications,
  InsertNotificationPreference,
  notificationPreferences,
  stripeProducts,
  stripePrices,
  stripeCustomers,
  stripeSubscriptions,
  stripePayments,
  stripeInvoices,
  feedbacks,
  feedbackResponses,
  InsertFeedback,
  InsertFeedbackResponse,
  automationRules,
  InsertAutomationRule,
  automationExecutions,
  InsertAutomationExecution,
  webhookConfigs,
  InsertWebhookConfig,
  webhookLogs,
  InsertWebhookLog,
  automationMetrics,
  InsertAutomationMetric,
  templateVariables,
  InsertTemplateVariable,
  testNotifications,
  InsertTestNotification,
  emailConfigs,
  InsertEmailConfig,
  emailMessages,
  InsertEmailMessage,
  customerSegments,
  InsertCustomerSegment,
  segmentMembers,
  InsertSegmentMember,
  delayedNotificationConfigs,
  InsertDelayedNotificationConfig,
  delayedNotifications,
  InsertDelayedNotification,
  twilioConfigs,
  InsertTwilioConfig,
  smsMessages,
  systemNotifications,
  InsertSystemNotification,
} from "../drizzle/schema";
import { ENV } from './_core/env';
import { and, desc, eq, gte, lte } from "drizzle-orm";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ CLIENTES ============
export async function createCustomer(data: InsertCustomer) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(customers).values(data);
  return result;
}

export async function getCustomersByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(customers).where(eq(customers.userId, userId));
}

export async function getCustomerById(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(customers)
    .where(and(eq(customers.id, id), eq(customers.userId, userId)))
    .limit(1);
  return result[0];
}

export async function updateCustomer(id: number, userId: number, data: Partial<InsertCustomer>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(customers)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(customers.id, id), eq(customers.userId, userId)));
}

export async function deleteCustomer(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .delete(customers)
    .where(and(eq(customers.id, id), eq(customers.userId, userId)));
}

// ============ DÍVIDAS ============
export async function createDebt(data: InsertDebt) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(debts).values(data);
}

export async function getDebtsByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(debts)
    .leftJoin(customers, eq(debts.customerId, customers.id))
    .where(eq(debts.userId, userId))
    .then((results) =>
      results.map((row) => ({
        ...row.debts,
        customer: row.customers,
      }))
    );
}

export async function getDebtsByCustomerId(customerId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(debts)
    .where(and(eq(debts.customerId, customerId), eq(debts.userId, userId)));
}

export async function getDebtById(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(debts)
    .where(and(eq(debts.id, id), eq(debts.userId, userId)))
    .limit(1);
  return result[0];
}

export async function updateDebt(id: number, userId: number, data: Partial<InsertDebt>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(debts)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(debts.id, id), eq(debts.userId, userId)));
}

export async function deleteDebt(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .delete(debts)
    .where(and(eq(debts.id, id), eq(debts.userId, userId)));
}

// ============ TEMPLATES DE MENSAGENS ============
export async function createMessageTemplate(data: InsertMessageTemplate) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(messageTemplates).values(data);
}

export async function getMessageTemplatesByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(messageTemplates).where(eq(messageTemplates.userId, userId));
}

export async function getMessageTemplateById(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(messageTemplates)
    .where(and(eq(messageTemplates.id, id), eq(messageTemplates.userId, userId)))
    .limit(1);
  return result[0];
}

export async function updateMessageTemplate(id: number, userId: number, data: Partial<InsertMessageTemplate>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(messageTemplates)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(messageTemplates.id, id), eq(messageTemplates.userId, userId)));
}

export async function deleteMessageTemplate(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .delete(messageTemplates)
    .where(and(eq(messageTemplates.id, id), eq(messageTemplates.userId, userId)));
}

// ============ RÉGUAS DE COBRANÇA ============
export async function createCollectionRule(data: InsertCollectionRule) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(collectionRules).values(data);
}

export async function getCollectionRulesByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(collectionRules).where(eq(collectionRules.userId, userId));
}

export async function getCollectionRuleById(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(collectionRules)
    .where(and(eq(collectionRules.id, id), eq(collectionRules.userId, userId)))
    .limit(1);
  return result[0];
}

export async function updateCollectionRule(id: number, userId: number, data: Partial<InsertCollectionRule>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(collectionRules)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(collectionRules.id, id), eq(collectionRules.userId, userId)));
}

export async function deleteCollectionRule(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .delete(collectionRules)
    .where(and(eq(collectionRules.id, id), eq(collectionRules.userId, userId)));
}

// ============ MENSAGENS AGENDADAS ============
export async function createScheduledMessage(data: InsertScheduledMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(scheduledMessages).values(data);
}

export async function getScheduledMessagesByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(scheduledMessages).where(eq(scheduledMessages.userId, userId));
}

export async function getPendingScheduledMessages() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(scheduledMessages)
    .where(and(eq(scheduledMessages.status, "pending"), lte(scheduledMessages.scheduledFor, new Date())));
}

export async function updateScheduledMessage(id: number, data: Partial<InsertScheduledMessage>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(scheduledMessages)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(scheduledMessages.id, id));
}

// ============ MENSAGENS ============
export async function createMessage(data: InsertMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(messages).values(data);
}

export async function getMessagesByCustomerId(customerId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(messages)
    .where(and(eq(messages.customerId, customerId), eq(messages.userId, userId)))
    .orderBy(desc(messages.createdAt));
}

export async function getMessagesByDebtId(debtId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(messages)
    .where(and(eq(messages.debtId, debtId), eq(messages.userId, userId)))
    .orderBy(desc(messages.createdAt));
}

// ============ LINKS DE PAGAMENTO ============
export async function createPaymentLink(data: InsertPaymentLink) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(paymentLinks).values(data);
}

export async function getPaymentLinksByDebtId(debtId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(paymentLinks)
    .where(and(eq(paymentLinks.debtId, debtId), eq(paymentLinks.userId, userId)));
}

// ============ CONFIGURAÇÕES DO USUÁRIO ============
export async function getUserConfig(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(userConfigs)
    .where(eq(userConfigs.userId, userId))
    .limit(1);
  return result[0];
}

export async function createOrUpdateUserConfig(userId: number, data: Partial<InsertUserConfig>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await getUserConfig(userId);
  if (existing) {
    return db
      .update(userConfigs)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(userConfigs.userId, userId));
  } else {
    return db.insert(userConfigs).values({ userId, ...data });
  }
}

// ============ AUDITORIA ============
export async function createAuditLog(data: InsertAuditLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(auditLogs).values(data);
}

// ============ NOTIFICAÇÕES ============
export async function createNotification(data: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(notifications).values(data);
}

export async function getNotificationsByUserId(userId: number, limit: number = 20) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function getUnreadNotificationsByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)))
    .orderBy(desc(notifications.createdAt));
}

export async function markNotificationAsRead(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(notifications)
    .set({ isRead: true, readAt: new Date() })
    .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
}

export async function markAllNotificationsAsRead(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(notifications)
    .set({ isRead: true, readAt: new Date() })
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
}

export async function deleteNotification(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .delete(notifications)
    .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
}

export async function getUnreadNotificationCount(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select({ count: notifications.id })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
  return result.length > 0 ? result.length : 0;
}

// ============ PREFERÊNCIAS DE NOTIFICAÇÕES ============
export async function getNotificationPreferences(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, userId))
    .limit(1);
  return result[0];
}

export async function createOrUpdateNotificationPreferences(userId: number, data: Partial<InsertNotificationPreference>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await getNotificationPreferences(userId);
  if (existing) {
    return db
      .update(notificationPreferences)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(notificationPreferences.userId, userId));
  } else {
    return db.insert(notificationPreferences).values({ userId, ...data });
  }
}


// ============ ADMINISTRADOR ============
export async function getAdminByEmail(email: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(admins)
    .where(eq(admins.email, email))
    .limit(1);
  return result[0];
}

export async function createAdmin(data: InsertAdmin) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(admins).values(data);
}

export async function getAllAdmins() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(admins).where(eq(admins.isActive, true));
}

export async function updateAdminLastLogin(adminId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(admins)
    .set({ lastLogin: new Date() })
    .where(eq(admins.id, adminId));
}


// ============ USUÁRIOS DO SISTEMA ============
export async function getSystemUserByEmail(email: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(systemUsers)
    .where(eq(systemUsers.email, email))
    .limit(1);

  return result[0];
}

export async function createSystemUser(data: Omit<InsertSystemUser, 'passwordHash'> & { password: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const passwordHash = await bcrypt.hash(data.password, 10);
  const { password, ...rest } = data;
  
  const result = await db.insert(systemUsers).values({
    ...rest,
    passwordHash,
  });
  
  // Retornar o usuário criado
  const createdUser = await getSystemUserByEmail(data.email);
  return createdUser;
}

export async function verifySystemUserPassword(email: string, password: string) {
  const user = await getSystemUserByEmail(email);
  if (!user) return null;
  
  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) return null;
  
  return user;
}

export async function getAllSystemUsers() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(systemUsers).where(eq(systemUsers.isActive, true));
}

export async function updateSystemUser(id: number, data: Partial<Omit<InsertSystemUser, 'passwordHash'> & { password?: string }>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updateData: any = { ...data, updatedAt: new Date() };
  
  if (data.password) {
    updateData.passwordHash = await bcrypt.hash(data.password, 10);
    delete updateData.password;
  }
  
  return db
    .update(systemUsers)
    .set(updateData)
    .where(eq(systemUsers.id, id));
}

export async function deleteSystemUser(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(systemUsers).where(eq(systemUsers.id, id));
}

export async function updateSystemUserLastLogin(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(systemUsers)
    .set({ lastLogin: new Date() })
    .where(eq(systemUsers.id, userId));
}


// ============ STRIPE FUNCTIONS ============

export async function getStripeProductsByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(stripeProducts).where(eq(stripeProducts.userId, userId));
}

export async function getStripeProductById(productId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(stripeProducts).where(
    and(eq(stripeProducts.id, productId), eq(stripeProducts.userId, userId))
  ).then(rows => rows[0]);
}

export async function getStripePricesByProductId(stripeProductId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(stripePrices).where(eq(stripePrices.stripeProductId, stripeProductId));
}

export async function getStripePaymentsByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(stripePayments).where(eq(stripePayments.userId, userId)).orderBy(desc(stripePayments.createdAt));
}

export async function getStripeSubscriptionsByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(stripeSubscriptions).where(eq(stripeSubscriptions.userId, userId)).orderBy(desc(stripeSubscriptions.createdAt));
}

export async function getStripeSubscriptionById(subscriptionId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(stripeSubscriptions).where(
    and(eq(stripeSubscriptions.id, subscriptionId), eq(stripeSubscriptions.userId, userId))
  ).then(rows => rows[0]);
}

export async function cancelStripeSubscription(subscriptionId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(stripeSubscriptions).set({
    status: "canceled",
    canceledAt: new Date(),
  }).where(
    and(eq(stripeSubscriptions.id, subscriptionId), eq(stripeSubscriptions.userId, userId))
  );
}

export async function getStripeInvoicesByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(stripeInvoices).where(eq(stripeInvoices.userId, userId)).orderBy(desc(stripeInvoices.createdAt));
}

export async function getStripeCustomerByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(stripeCustomers).where(eq(stripeCustomers.userId, userId)).then(rows => rows[0]);
}


// ============ FEEDBACK ============

export async function createFeedback(data: InsertFeedback) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(feedbacks).values(data);
}

export async function getFeedbacksByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(feedbacks)
    .where(eq(feedbacks.userId, userId))
    .orderBy(desc(feedbacks.createdAt));
}

export async function getAllFeedbacks(limit: number = 50, offset: number = 0) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(feedbacks)
    .orderBy(desc(feedbacks.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getFeedbackById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(feedbacks)
    .where(eq(feedbacks.id, id))
    .limit(1);
  return result[0];
}

export async function updateFeedbackStatus(id: number, status: string, readAt?: Date, resolvedAt?: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateData: any = { status, updatedAt: new Date() };
  if (readAt) updateData.readAt = readAt;
  if (resolvedAt) updateData.resolvedAt = resolvedAt;
  
  return db
    .update(feedbacks)
    .set(updateData)
    .where(eq(feedbacks.id, id));
}

export async function getFeedbackCount() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select({ count: feedbacks.id }).from(feedbacks);
  return result.length;
}

export async function getNewFeedbackCount() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select({ count: feedbacks.id })
    .from(feedbacks)
    .where(eq(feedbacks.status, "new"));
  return result.length;
}

// ============ FEEDBACK RESPONSES ============

export async function createFeedbackResponse(data: InsertFeedbackResponse) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(feedbackResponses).values(data);
}

export async function getFeedbackResponsesByFeedbackId(feedbackId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(feedbackResponses)
    .where(eq(feedbackResponses.feedbackId, feedbackId))
    .orderBy(desc(feedbackResponses.createdAt));
}

export async function getFeedbackResponseById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(feedbackResponses)
    .where(eq(feedbackResponses.id, id))
    .limit(1);
  return result[0];
}

export async function updateFeedbackResponse(id: number, message: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(feedbackResponses)
    .set({ message, updatedAt: new Date() })
    .where(eq(feedbackResponses.id, id));
}

export async function deleteFeedbackResponse(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .delete(feedbackResponses)
    .where(eq(feedbackResponses.id, id));
}


// ============ FUNÇÕES DE RETRY DE MENSAGENS AGENDADAS ============

export async function getFailedScheduledMessages(limit: number = 50) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(scheduledMessages)
    .where(
      and(
        eq(scheduledMessages.status, "failed"),
        lt(scheduledMessages.retryCount, scheduledMessages.maxRetries)
      )
    )
    .limit(limit);
}

export async function getScheduledMessagesReadyForRetry() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const now = new Date();
  return db
    .select()
    .from(scheduledMessages)
    .where(
      and(
        eq(scheduledMessages.status, "failed"),
        lt(scheduledMessages.retryCount, scheduledMessages.maxRetries),
        or(
          isNull(scheduledMessages.nextRetryAt),
          lte(scheduledMessages.nextRetryAt, now)
        )
      )
    );
}

export async function updateScheduledMessageRetry(
  id: number,
  retryCount: number,
  nextRetryAt: Date | null,
  errorMessage?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(scheduledMessages)
    .set({
      retryCount,
      nextRetryAt,
      errorMessage: errorMessage || undefined,
      updatedAt: new Date(),
    })
    .where(eq(scheduledMessages.id, id));
}

export async function markScheduledMessageAsRetryExhausted(
  id: number,
  errorMessage: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(scheduledMessages)
    .set({
      status: "failed",
      errorMessage,
      updatedAt: new Date(),
    })
    .where(eq(scheduledMessages.id, id));
}

export async function createFailureNotification(
  userId: number,
  scheduledMessageId: number,
  customerId: number,
  debtId: number,
  errorMessage: string,
  retryCount: number,
  maxRetries: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const isExhausted = retryCount >= maxRetries;
  const title = isExhausted
    ? "❌ Falha ao Enviar Mensagem - Tentativas Esgotadas"
    : `⚠️ Falha ao Enviar Mensagem (${retryCount}/${maxRetries})`;

  const message = isExhausted
    ? `A mensagem agendada falhou após ${maxRetries} tentativas. Erro: ${errorMessage}`
    : `Falha ao enviar mensagem. Tentativa ${retryCount} de ${maxRetries}. Próxima tentativa em breve.`;

  return db.insert(notifications).values({
    userId,
    type: isExhausted ? "error" : "warning",
    title,
    message,
    icon: isExhausted ? "alert-circle" : "alert-triangle",
    actionUrl: `/scheduled-messages?id=${scheduledMessageId}`,
    actionLabel: "Ver Detalhes",
    relatedEntityType: "scheduledMessage",
    relatedEntityId: scheduledMessageId,
    isRead: false,
  });
}


// ============ FUNÇÕES DE AUTOMAÇÃO RECORRENTE ============

export async function createAutomationRule(data: InsertAutomationRule) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(automationRules).values(data);
}

export async function getAutomationRulesByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(automationRules)
    .where(eq(automationRules.userId, userId))
    .orderBy(desc(automationRules.createdAt));
}

export async function getAutomationRuleById(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(automationRules)
    .where(and(eq(automationRules.id, id), eq(automationRules.userId, userId)))
    .limit(1);
}

export async function updateAutomationRule(id: number, data: Partial<InsertAutomationRule>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(automationRules)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(automationRules.id, id));
}

export async function deleteAutomationRule(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(automationRules).where(eq(automationRules.id, id));
}

export async function getActiveAutomationRules() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(automationRules)
    .where(eq(automationRules.isActive, true))
    .orderBy(desc(automationRules.createdAt));
}

export async function createAutomationExecution(data: InsertAutomationExecution) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(automationExecutions).values(data);
}

export async function getAutomationExecutionsByRuleId(ruleId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(automationExecutions)
    .where(eq(automationExecutions.automationRuleId, ruleId))
    .orderBy(desc(automationExecutions.createdAt));
}

export async function updateAutomationExecution(
  id: number,
  status: "pending" | "executed" | "skipped" | "failed",
  errorMessage?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(automationExecutions)
    .set({
      status,
      errorMessage: errorMessage || undefined,
      executedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(automationExecutions.id, id));
}

export async function getPendingAutomationExecutions() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(automationExecutions)
    .where(eq(automationExecutions.status, "pending"))
    .orderBy(desc(automationExecutions.createdAt));
}


// ============ WEBHOOK FUNCTIONS ============

export async function createWebhookConfig(config: InsertWebhookConfig) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(webhookConfigs).values(config);
  return result;
}

export async function getWebhookConfigsByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .select()
    .from(webhookConfigs)
    .where(eq(webhookConfigs.userId, userId))
    .orderBy(desc(webhookConfigs.createdAt));
}

export async function getWebhookConfigById(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .select()
    .from(webhookConfigs)
    .where(and(eq(webhookConfigs.id, id), eq(webhookConfigs.userId, userId)));
}

export async function updateWebhookConfig(id: number, data: Partial<InsertWebhookConfig>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .update(webhookConfigs)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(webhookConfigs.id, id));
}

export async function deleteWebhookConfig(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.delete(webhookConfigs).where(eq(webhookConfigs.id, id));
}

// ============ WEBHOOK LOG FUNCTIONS ============

export async function createWebhookLog(log: InsertWebhookLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(webhookLogs).values(log);
}

export async function getWebhookLogsByConfigId(configId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .select()
    .from(webhookLogs)
    .where(eq(webhookLogs.webhookConfigId, configId))
    .orderBy(desc(webhookLogs.createdAt))
    .limit(100);
}

export async function getPendingWebhookLogs() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .select()
    .from(webhookLogs)
    .where(or(
      eq(webhookLogs.status, "pending"),
      eq(webhookLogs.status, "retrying")
    ))
    .orderBy(asc(webhookLogs.nextRetryAt));
}

export async function updateWebhookLog(id: number, data: Partial<InsertWebhookLog>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .update(webhookLogs)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(webhookLogs.id, id));
}

// ============ AUTOMATION METRICS FUNCTIONS ============

export async function createAutomationMetric(metric: InsertAutomationMetric) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(automationMetrics).values(metric);
}

export async function getAutomationMetricByRuleId(ruleId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .select()
    .from(automationMetrics)
    .where(eq(automationMetrics.automationRuleId, ruleId));
}

export async function updateAutomationMetric(ruleId: number, data: Partial<InsertAutomationMetric>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .update(automationMetrics)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(automationMetrics.automationRuleId, ruleId));
}

// ============ TEMPLATE VARIABLES FUNCTIONS ============

export async function createTemplateVariable(variable: InsertTemplateVariable) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(templateVariables).values(variable);
}

export async function getTemplateVariablesByTemplateId(templateId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .select()
    .from(templateVariables)
    .where(eq(templateVariables.messageTemplateId, templateId))
    .orderBy(asc(templateVariables.variableName));
}

export async function updateTemplateVariable(id: number, data: Partial<InsertTemplateVariable>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .update(templateVariables)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(templateVariables.id, id));
}

export async function deleteTemplateVariable(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.delete(templateVariables).where(eq(templateVariables.id, id));
}


// ============ NOTIFICAÇÕES DE TESTES ============

export async function createTestNotification(data: {
  userId: number;
  abTestId: number;
  type: "test_started" | "test_completed" | "winner_identified" | "significance_reached";
  title: string;
  message: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(testNotifications).values(data);
}

export async function getTestNotifications(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .select()
    .from(testNotifications)
    .where(eq(testNotifications.userId, userId))
    .orderBy(desc(testNotifications.createdAt));
}

export async function markTestNotificationAsRead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .update(testNotifications)
    .set({ isRead: true })
    .where(eq(testNotifications.id, id));
}

// ============ CONFIGURAÇÕES DE EMAIL ============

export async function createEmailConfig(data: {
  userId: number;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  fromEmail: string;
  fromName?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(emailConfigs).values(data);
}

export async function getEmailConfig(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .select()
    .from(emailConfigs)
    .where(eq(emailConfigs.userId, userId))
    .limit(1);
}

export async function updateEmailConfig(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .update(emailConfigs)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(emailConfigs.userId, userId));
}

// ============ MENSAGENS DE EMAIL ============

export async function createEmailMessage(data: {
  userId: number;
  customerId?: number;
  subject: string;
  body: string;
  recipientEmail: string;
  messageType: "manual" | "automated" | "template";
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(emailMessages).values(data);
}

export async function updateEmailMessageStatus(
  id: number,
  status: "pending" | "sent" | "failed" | "bounced",
  failureReason?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .update(emailMessages)
    .set({
      status,
      failureReason: failureReason || null,
      sentAt: status === "sent" ? new Date() : null,
    })
    .where(eq(emailMessages.id, id));
}

// ============ SEGMENTAÇÃO DE CLIENTES ============

export async function createCustomerSegment(data: {
  userId: number;
  name: string;
  description?: string;
  rules: string; // JSON string
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(customerSegments).values(data);
}

export async function getCustomerSegments(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .select()
    .from(customerSegments)
    .where(eq(customerSegments.userId, userId))
    .orderBy(desc(customerSegments.createdAt));
}

export async function updateCustomerSegment(
  id: number,
  data: {
    name?: string;
    description?: string;
    rules?: string;
    customerCount?: number;
    isActive?: boolean;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .update(customerSegments)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(customerSegments.id, id));
}

export async function deleteCustomerSegment(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Delete members first
  await db.delete(segmentMembers).where(eq(segmentMembers.segmentId, id));
  
  // Then delete segment
  return db.delete(customerSegments).where(eq(customerSegments.id, id));
}

export async function addSegmentMember(segmentId: number, customerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(segmentMembers).values({ segmentId, customerId });
}

export async function getSegmentMembers(segmentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .select({ customerId: segmentMembers.customerId })
    .from(segmentMembers)
    .where(eq(segmentMembers.segmentId, segmentId));
}

export async function removeSegmentMember(segmentId: number, customerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .delete(segmentMembers)
    .where(
      and(
        eq(segmentMembers.segmentId, segmentId),
        eq(segmentMembers.customerId, customerId)
      )
    );
}


// ============ NOTIFICAÇÕES DE ATRASO ============

export async function getDelayedNotificationConfig(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db
    .select()
    .from(delayedNotificationConfigs)
    .where(eq(delayedNotificationConfigs.userId, userId))
    .limit(1);
  
  return result[0] || null;
}

export async function upsertDelayedNotificationConfig(config: InsertDelayedNotificationConfig) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  if (!config.userId) throw new Error("userId is required");
  
  const existing = await getDelayedNotificationConfig(config.userId);
  
  if (existing) {
    return db
      .update(delayedNotificationConfigs)
      .set(config)
      .where(eq(delayedNotificationConfigs.userId, config.userId));
  } else {
    return db.insert(delayedNotificationConfigs).values(config);
  }
}

export async function createDelayedNotification(notification: InsertDelayedNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(delayedNotifications).values(notification);
}

export async function getDelayedNotificationsByUser(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .select()
    .from(delayedNotifications)
    .where(eq(delayedNotifications.userId, userId))
    .orderBy(desc(delayedNotifications.createdAt))
    .limit(limit);
}

export async function getUnreadDelayedNotifications(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .select()
    .from(delayedNotifications)
    .where(
      and(
        eq(delayedNotifications.userId, userId),
        eq(delayedNotifications.notificationStatus, "pending")
      )
    )
    .orderBy(desc(delayedNotifications.createdAt));
}

export async function markDelayedNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .update(delayedNotifications)
    .set({ 
      notificationStatus: "read",
      readAt: new Date()
    })
    .where(eq(delayedNotifications.id, notificationId));
}

export async function dismissDelayedNotification(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .update(delayedNotifications)
    .set({ 
      notificationStatus: "dismissed",
      dismissedAt: new Date()
    })
    .where(eq(delayedNotifications.id, notificationId));
}

export async function getDebtsOverdue(userId: number, delayDays: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - delayDays);
  
  return db
    .select({
      debt: debts,
      customer: customers,
    })
    .from(debts)
    .innerJoin(customers, eq(debts.customerId, customers.id))
    .where(
      and(
        eq(debts.userId, userId),
        eq(debts.status, "overdue"),
        lte(debts.dueDate, cutoffDate)
      )
    );
}

export async function getLastNotificationForDebt(debtId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db
    .select()
    .from(delayedNotifications)
    .where(eq(delayedNotifications.debtId, debtId))
    .orderBy(desc(delayedNotifications.createdAt))
    .limit(1);
  
  return result[0] || null;
}


export async function getDelayedNotificationById(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db
    .select()
    .from(delayedNotifications)
    .where(eq(delayedNotifications.id, notificationId))
    .limit(1);
  
  return result[0] || null;
}


// ============ TWILIO CONFIG FUNCTIONS ============

export async function getTwilioConfig(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db
    .select()
    .from(twilioConfigs)
    .where(eq(twilioConfigs.userId, userId))
    .limit(1);
  
  return result[0] || null;
}

export async function upsertTwilioConfig(userId: number, config: {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
  isActive?: boolean;
  isVerified?: boolean;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getTwilioConfig(userId);
  
  if (existing) {
    await db
      .update(twilioConfigs)
      .set({
        accountSid: config.accountSid,
        authToken: config.authToken,
        phoneNumber: config.phoneNumber,
        isActive: config.isActive !== undefined ? config.isActive : existing.isActive,
        isVerified: config.isVerified !== undefined ? config.isVerified : existing.isVerified,
        updatedAt: new Date(),
      })
      .where(eq(twilioConfigs.userId, userId));
  } else {
    await db.insert(twilioConfigs).values({
      userId,
      accountSid: config.accountSid,
      authToken: config.authToken,
      phoneNumber: config.phoneNumber,
      isActive: config.isActive ?? false,
      isVerified: config.isVerified ?? false,
    });
  }
}

export async function updateTwilioConfigStatus(userId: number, isActive: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(twilioConfigs)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(twilioConfigs.userId, userId));
}

export async function deleteTwilioConfig(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(twilioConfigs).where(eq(twilioConfigs.userId, userId));
}

// SMS Messages
export async function getSMSMessagesByUserId(userId: number) {
  const db = await getDb();
  if (!db) return null;

  try {
    // Verificar se a tabela smsMessages existe no schema
    const result = await db.select().from(smsMessages).where(eq(smsMessages.userId, userId));
    return result;
  } catch (error) {
    console.warn("[Database] SMS messages table may not exist:", error);
    return null;
  }
}


// ============ SYSTEM NOTIFICATIONS FUNCTIONS ============

export async function createSystemNotif(data: {
  userId: number;
  title: string;
  message: string;
  type?: "info" | "success" | "warning" | "error" | "update";
  icon?: string;
  actionUrl?: string;
  actionLabel?: string;
  expiresAt?: Date;
  createdBy?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(systemNotifications).values({
    userId: data.userId,
    title: data.title,
    message: data.message,
    type: data.type || "info",
    icon: data.icon,
    actionUrl: data.actionUrl,
    actionLabel: data.actionLabel,
    expiresAt: data.expiresAt,
    createdBy: data.createdBy,
    isRead: false,
  });

  return result;
}

export async function getSystemNotifsByUserId(userId: number, includeRead: boolean = false) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  let query = db
    .select()
    .from(systemNotifications)
    .where(eq(systemNotifications.userId, userId));

  if (!includeRead) {
    query = query.where(eq(systemNotifications.isRead, false));
  }

  return await query.orderBy(desc(systemNotifications.createdAt));
}

export async function markSystemNotifAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(systemNotifications)
    .set({
      isRead: true,
      readAt: new Date(),
    })
    .where(eq(systemNotifications.id, notificationId));
}

export async function markAllSystemNotifsAsRead(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(systemNotifications)
    .set({
      isRead: true,
      readAt: new Date(),
    })
    .where(and(eq(systemNotifications.userId, userId), eq(systemNotifications.isRead, false)));
}

export async function deleteSystemNotif(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(systemNotifications)
    .where(eq(systemNotifications.id, notificationId));
}

export async function getUnreadSystemNotifCount(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select({ count: count() })
    .from(systemNotifications)
    .where(and(eq(systemNotifications.userId, userId), eq(systemNotifications.isRead, false)));

  return result[0]?.count || 0;
}

export async function sendNotifToAllUsers(data: {
  title: string;
  message: string;
  type?: "info" | "success" | "warning" | "error" | "update";
  icon?: string;
  actionUrl?: string;
  actionLabel?: string;
  expiresAt?: Date;
  createdBy?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get all system users
  const allUsers = await db.select({ id: systemUsers.id }).from(systemUsers);

  // Create notification for each user
  const notifications = allUsers.map((user) => ({
    userId: user.id,
    title: data.title,
    message: data.message,
    type: data.type || "info" as const,
    icon: data.icon,
    actionUrl: data.actionUrl,
    actionLabel: data.actionLabel,
    expiresAt: data.expiresAt,
    createdBy: data.createdBy,
    isRead: false,
  }));

  if (notifications.length > 0) {
    await db.insert(systemNotifications).values(notifications);
  }

  return notifications.length;
}
