import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createAutomationRule,
  getAutomationRulesByUserId,
  getAutomationRuleById,
  updateAutomationRule,
  deleteAutomationRule,
  getAutomationExecutionsByRuleId,
  getPendingAutomationExecutions,
  getAutomationMetricByRuleId,
} from "../db";

export const automationsRouter = router({
  // Criar nova regra de automação
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "Nome é obrigatório"),
        description: z.string().optional(),
        triggerType: z.enum([
          "days_before_due",
          "days_after_due",
          "on_payment",
          "on_customer_created",
          "on_debt_created",
          "custom_date",
        ]),
        triggerDays: z.number().optional(),
        messageTemplateId: z.number(),
        messageType: z.enum(["whatsapp", "email", "both"]).default("whatsapp"),
        isActive: z.boolean().default(true),
        applyToAllCustomers: z.boolean().default(true),
        customerFilter: z.string().optional(),
        maxRetries: z.number().default(3),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await createAutomationRule({
          userId: ctx.user.id,
          ...input,
        });
        return {
          success: true,
          message: "Regra de automação criada com sucesso",
        };
      } catch (error) {
        console.error("[automationsRouter] Erro ao criar regra:", error);
        throw error;
      }
    }),

  // Listar regras de automação do usuário
  list: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await getAutomationRulesByUserId(ctx.user.id);
    } catch (error) {
      console.error("[automationsRouter] Erro ao listar regras:", error);
      throw error;
    }
  }),

  // Obter detalhes de uma regra
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      try {
        const rules = await getAutomationRuleById(input.id, ctx.user.id);
        if (rules.length === 0) {
          throw new Error("Regra de automação não encontrada");
        }
        return rules[0];
      } catch (error) {
        console.error("[automationsRouter] Erro ao obter regra:", error);
        throw error;
      }
    }),

  // Atualizar regra de automação
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        triggerType: z.enum([
          "days_before_due",
          "days_after_due",
          "on_payment",
          "on_customer_created",
          "on_debt_created",
          "custom_date",
        ]).optional(),
        triggerDays: z.number().optional(),
        messageTemplateId: z.number().optional(),
        messageType: z.enum(["whatsapp", "email", "both"]).optional(),
        isActive: z.boolean().optional(),
        applyToAllCustomers: z.boolean().optional(),
        customerFilter: z.string().optional(),
        maxRetries: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const { id, ...updateData } = input;
        
        // Verificar se a regra pertence ao usuário
        const rules = await getAutomationRuleById(id, ctx.user.id);
        if (rules.length === 0) {
          throw new Error("Regra de automação não encontrada");
        }

        await updateAutomationRule(id, updateData);
        
        return {
          success: true,
          message: "Regra de automação atualizada com sucesso",
        };
      } catch (error) {
        console.error("[automationsRouter] Erro ao atualizar regra:", error);
        throw error;
      }
    }),

  // Deletar regra de automação
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Verificar se a regra pertence ao usuário
        const rules = await getAutomationRuleById(input.id, ctx.user.id);
        if (rules.length === 0) {
          throw new Error("Regra de automação não encontrada");
        }

        await deleteAutomationRule(input.id);
        
        return {
          success: true,
          message: "Regra de automação deletada com sucesso",
        };
      } catch (error) {
        console.error("[automationsRouter] Erro ao deletar regra:", error);
        throw error;
      }
    }),

  // Obter execuções de uma regra
  getExecutionsByRule: protectedProcedure
    .input(z.object({ ruleId: z.number() }))
    .query(async ({ ctx, input }) => {
      try {
        // Verificar se a regra pertence ao usuário
        const rules = await getAutomationRuleById(input.ruleId, ctx.user.id);
        if (rules.length === 0) {
          throw new Error("Regra de automação não encontrada");
        }

        const executions = await getAutomationExecutionsByRuleId(input.ruleId);
        return executions;
      } catch (error) {
        console.error("[automationsRouter] Erro ao obter execuções:", error);
        throw error;
      }
    }),

  // Obter execuções pendentes
  getPendingExecutions: protectedProcedure.query(async ({ ctx }) => {
    try {
      const executions = await getPendingAutomationExecutions();
      // Filtrar apenas execuções de regras do usuário
      const userRules = await getAutomationRulesByUserId(ctx.user.id);
      const userRuleIds = userRules.map((r) => r.id);
      return executions.filter((e) => userRuleIds.includes(e.automationRuleId));
    } catch (error) {
      console.error(
        "[automationsRouter] Erro ao obter execuções pendentes:",
        error
      );
      throw error;
    }
  }),

  // Obter métricas de automação
  getMetrics: protectedProcedure.query(async ({ ctx }) => {
    try {
      const rules = await getAutomationRulesByUserId(ctx.user.id);
      const metrics = [];
      
      for (const rule of rules) {
        const ruleMetrics = await getAutomationMetricByRuleId(rule.id);
        if (ruleMetrics.length > 0) {
          metrics.push(ruleMetrics[0]);
        }
      }
      
      return metrics;
    } catch (error) {
      console.error("[automationsRouter] Erro ao obter métricas:", error);
      throw error;
    }
  }),

  // Obter execuções para gráficos
  getExecutions: protectedProcedure.query(async ({ ctx }) => {
    try {
      const rules = await getAutomationRulesByUserId(ctx.user.id);
      const allExecutions = [];
      
      for (const rule of rules) {
        const executions = await getAutomationExecutionsByRuleId(rule.id);
        allExecutions.push(...executions);
      }
      
      return allExecutions;
    } catch (error) {
      console.error("[automationsRouter] Erro ao obter execuções:", error);
      throw error;
    }
  }),
});
