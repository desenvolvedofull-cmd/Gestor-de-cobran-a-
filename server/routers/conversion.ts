import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { conversionMetrics } from "../../drizzle/schema";
import { eq, desc, gte, lte } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const conversionRouter = router({
  // Obter métricas de conversão
  getMetrics: protectedProcedure
    .input(
      z.object({
        automationRuleId: z.number().optional(),
        messageTemplateId: z.number().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      let query = db.select().from(conversionMetrics);

      if (input.automationRuleId) {
        query = query.where(eq(conversionMetrics.automationRuleId, input.automationRuleId));
      }

      if (input.messageTemplateId) {
        query = query.where(eq(conversionMetrics.messageTemplateId, input.messageTemplateId));
      }

      if (input.startDate) {
        query = query.where(gte(conversionMetrics.periodStart, input.startDate));
      }

      if (input.endDate) {
        query = query.where(lte(conversionMetrics.periodEnd, input.endDate));
      }

      const metrics = await query.orderBy(desc(conversionMetrics.createdAt));
      return metrics;
    }),

  // Calcular ROI
  calculateROI: protectedProcedure
    .input(
      z.object({
        messageTemplateId: z.number(),
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const metrics = await db
        .select()
        .from(conversionMetrics)
        .where(eq(conversionMetrics.messageTemplateId, input.messageTemplateId));

      const filteredMetrics = metrics.filter(
        (m) => m.periodStart >= input.startDate && m.periodEnd <= input.endDate
      );

      const totalRevenue = filteredMetrics.reduce((sum, m) => sum + (m.totalRevenue || 0), 0);
      const totalSent = filteredMetrics.reduce((sum, m) => sum + (m.totalSent || 0), 0);
      const averageCostPerMessage = 0.05; // Custo estimado por mensagem em centavos

      const totalCost = totalSent * averageCostPerMessage;
      const roi = totalCost > 0 ? ((totalRevenue - totalCost) / totalCost) * 100 : 0;

      return {
        totalRevenue: totalRevenue / 100, // Converter para reais
        totalCost: totalCost / 100,
        roi: Math.round(roi),
        totalSent,
        averageRevenuePerMessage: totalSent > 0 ? (totalRevenue / totalSent) / 100 : 0,
      };
    }),

  // Comparar performance de templates
  compareTemplates: protectedProcedure
    .input(
      z.object({
        templateIds: z.array(z.number()).min(2).max(5),
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const comparison = await Promise.all(
        input.templateIds.map(async (templateId) => {
          const metrics = await db
            .select()
            .from(conversionMetrics)
            .where(eq(conversionMetrics.messageTemplateId, templateId));

          const filteredMetrics = metrics.filter(
            (m) => m.periodStart >= input.startDate && m.periodEnd <= input.endDate
          );

          const totalSent = filteredMetrics.reduce((sum, m) => sum + (m.totalSent || 0), 0);
          const totalPaid = filteredMetrics.reduce((sum, m) => sum + (m.totalPaid || 0), 0);
          const totalRevenue = filteredMetrics.reduce((sum, m) => sum + (m.totalRevenue || 0), 0);

          return {
            templateId,
            totalSent,
            totalPaid,
            totalRevenue: totalRevenue / 100,
            conversionRate: totalSent > 0 ? Math.round((totalPaid / totalSent) * 100) : 0,
            averageRevenuePerMessage: totalSent > 0 ? (totalRevenue / totalSent) / 100 : 0,
          };
        })
      );

      return comparison.sort((a, b) => b.conversionRate - a.conversionRate);
    }),

  // Obter tendências de conversão
  getTrends: protectedProcedure
    .input(
      z.object({
        messageTemplateId: z.number(),
        days: z.number().default(30),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const startDate = new Date();
      startDate.setDate(startDate.getDate() - input.days);

      const metrics = await db
        .select()
        .from(conversionMetrics)
        .where(eq(conversionMetrics.messageTemplateId, input.messageTemplateId));

      const filteredMetrics = metrics.filter((m) => m.periodStart >= startDate);

      const trends = filteredMetrics.map((m) => ({
        date: m.periodStart,
        totalSent: m.totalSent,
        totalPaid: m.totalPaid,
        conversionRate: m.conversionRate,
        revenue: m.totalRevenue / 100,
      }));

      return trends.sort((a, b) => a.date.getTime() - b.date.getTime());
    }),
});
