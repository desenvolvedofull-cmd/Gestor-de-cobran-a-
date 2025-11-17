import { eq, and } from "drizzle-orm";
import { getDb } from "../db";
import {
  stripeProducts,
  stripePrices,
  stripeCustomers,
  stripeSubscriptions,
  stripeInvoices,
  stripePayments,
  InsertStripeProduct,
  InsertStripePrice,
  InsertStripeCustomer,
  InsertStripeSubscription,
  InsertStripeInvoice,
  InsertStripePayment,
} from "../../drizzle/schema";

// ============ STRIPE PRODUCTS ============
export async function createStripeProduct(data: InsertStripeProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(stripeProducts).values(data);
}

export async function getStripeProductByStripeId(stripeProductId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(stripeProducts)
    .where(eq(stripeProducts.stripeProductId, stripeProductId))
    .limit(1);
  return result[0];
}

export async function getStripeProductsByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(stripeProducts).where(eq(stripeProducts.userId, userId));
}

// ============ STRIPE PRICES ============
export async function createStripePrice(data: InsertStripePrice) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(stripePrices).values(data);
}

export async function getStripePriceByStripeId(stripePriceId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(stripePrices)
    .where(eq(stripePrices.stripePriceId, stripePriceId))
    .limit(1);
  return result[0];
}

export async function getStripePricesByProductId(stripeProductId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(stripePrices)
    .where(eq(stripePrices.stripeProductId, stripeProductId));
}

// ============ STRIPE CUSTOMERS ============
export async function createStripeCustomer(data: InsertStripeCustomer) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(stripeCustomers).values(data);
}

export async function getStripeCustomerByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(stripeCustomers)
    .where(eq(stripeCustomers.userId, userId))
    .limit(1);
  return result[0];
}

export async function getStripeCustomerByStripeId(stripeCustomerId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(stripeCustomers)
    .where(eq(stripeCustomers.stripeCustomerId, stripeCustomerId))
    .limit(1);
  return result[0];
}

// ============ STRIPE SUBSCRIPTIONS ============
export async function createStripeSubscription(data: InsertStripeSubscription) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(stripeSubscriptions).values(data);
}

export async function getStripeSubscriptionByStripeId(stripeSubscriptionId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(stripeSubscriptions)
    .where(eq(stripeSubscriptions.stripeSubscriptionId, stripeSubscriptionId))
    .limit(1);
  return result[0];
}

export async function getStripeSubscriptionsByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(stripeSubscriptions)
    .where(eq(stripeSubscriptions.userId, userId));
}

export async function updateStripeSubscription(
  stripeSubscriptionId: string,
  data: Partial<InsertStripeSubscription>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(stripeSubscriptions)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(stripeSubscriptions.stripeSubscriptionId, stripeSubscriptionId));
}

// ============ STRIPE INVOICES ============
export async function createStripeInvoice(data: InsertStripeInvoice) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(stripeInvoices).values(data);
}

export async function getStripeInvoiceByStripeId(stripeInvoiceId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(stripeInvoices)
    .where(eq(stripeInvoices.stripeInvoiceId, stripeInvoiceId))
    .limit(1);
  return result[0];
}

export async function getStripeInvoicesByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(stripeInvoices).where(eq(stripeInvoices.userId, userId));
}

export async function updateStripeInvoice(
  stripeInvoiceId: string,
  data: Partial<InsertStripeInvoice>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(stripeInvoices)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(stripeInvoices.stripeInvoiceId, stripeInvoiceId));
}

// ============ STRIPE PAYMENTS ============
export async function createStripePayment(data: InsertStripePayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(stripePayments).values(data);
}

export async function getStripePaymentByStripeId(stripePaymentIntentId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(stripePayments)
    .where(eq(stripePayments.stripePaymentIntentId, stripePaymentIntentId))
    .limit(1);
  return result[0];
}

export async function getStripePaymentsByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(stripePayments).where(eq(stripePayments.userId, userId));
}

export async function updateStripePayment(
  stripePaymentIntentId: string,
  data: Partial<InsertStripePayment>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(stripePayments)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(stripePayments.stripePaymentIntentId, stripePaymentIntentId));
}
