import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { abTests, abTestResults } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const abTestingRouter = router({
  // Criar novo A/B test
  createTest: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        templateAId: z.number(),
        templateBId: z.number(),
        splitPercentage: z.number().min(1).max(99).default(50),
        endDate: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const result = await db.insert(abTests).values({
        userId: ctx.user.id,
        name: input.name,
        description: input.description,
        templateAId: input.templateAId,
        templateBId: input.templateBId,
        splitPercentage: input.splitPercentage,
        startDate: new Date(),
        endDate: input.endDate,
        status: "running",
      });

      return { success: true, testId: result.insertId };
    }),

  // Listar A/B tests
  listTests: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

    const tests = await db
      .select()
      .from(abTests)
      .where(eq(abTests.userId, ctx.user.id))
      .orderBy(desc(abTests.createdAt));

    return tests;
  }),

  // Obter detalhes do teste
  getTest: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const test = await db
        .select()
        .from(abTests)
        .where(eq(abTests.id, input.id))
        .limit(1);

      if (!test[0] || test[0].userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Test not found" });
      }

      const results = await db
        .select()
        .from(abTestResults)
        .where(eq(abTestResults.abTestId, input.id));

      return { test: test[0], results };
    }),

  // Atualizar status do teste
  updateTestStatus: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["running", "paused", "completed", "archived"]),
        winnerTemplateId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const test = await db
        .select()
        .from(abTests)
        .where(eq(abTests.id, input.id))
        .limit(1);

      if (!test[0] || test[0].userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Test not found" });
      }

      const updateData: any = { status: input.status };
      if (input.status === "completed" && input.winnerTemplateId) {
        updateData.winnerTemplateId = input.winnerTemplateId;
      }

      await db.update(abTests).set(updateData).where(eq(abTests.id, input.id));

      return { success: true };
    }),

  // Deletar teste
  deleteTest: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const test = await db
        .select()
        .from(abTests)
        .where(eq(abTests.id, input.id))
        .limit(1);

      if (!test[0] || test[0].userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Test not found" });
      }

      await db.delete(abTests).where(eq(abTests.id, input.id));

      return { success: true };
    }),

  // Calcular significância estatística
  calculateSignificance: protectedProcedure
    .input(z.object({ testId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const test = await db
        .select()
        .from(abTests)
        .where(eq(abTests.id, input.testId))
        .limit(1);

      if (!test[0] || test[0].userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Test not found" });
      }

      const results = await db
        .select()
        .from(abTestResults)
        .where(eq(abTestResults.abTestId, input.testId));

      if (results.length < 2) {
        return { hasSignificance: false, confidence: 0, pValue: 1, recommendation: "Dados insuficientes" };
      }

      // Cálculo simplificado de significância (Chi-square test)
      const resultA = results[0];
      const resultB = results[1];

      const paidA = resultA.totalPaid;
      const paidB = resultB.totalPaid;
      const sentA = resultA.totalSent;
      const sentB = resultB.totalSent;

      const rateA = sentA > 0 ? paidA / sentA : 0;
      const rateB = sentB > 0 ? paidB / sentB : 0;

      const pooledRate = (paidA + paidB) / (sentA + sentB);
      const se = Math.sqrt(pooledRate * (1 - pooledRate) * (1 / sentA + 1 / sentB));
      const zScore = se > 0 ? (rateA - rateB) / se : 0;

      // Aproximação de p-value usando distribuição normal
      const pValue = 2 * (1 - normalCDF(Math.abs(zScore)));
      const confidence = Math.round((1 - pValue) * 100);

      const hasSignificance = pValue < 0.05;
      const winner = rateA > rateB ? "A" : "B";
      const recommendation = hasSignificance
        ? `Template ${winner} é significativamente melhor com ${confidence}% de confiança`
        : "Não há diferença significativa ainda";

      return { hasSignificance, confidence, pValue, recommendation, winner };
    }),
});

// Função auxiliar para calcular CDF da distribuição normal
function normalCDF(x: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x) / Math.sqrt(2);

  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x));

  return 0.5 * (1.0 + sign * y);
}
