import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { drizzle } from "drizzle-orm/mysql2";
import { favoritedLeads, searchHistory } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { ENV } from "../_core/env";

let db: ReturnType<typeof drizzle> | null = null;

async function getDb() {
  if (!db && process.env.DATABASE_URL) {
    try {
      db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      db = null;
    }
  }
  return db;
}

export const leadsAdvancedRouter = router({
  // ============ FAVORITOS ============
  
  addFavorite: protectedProcedure
    .input(
      z.object({
        leadName: z.string().min(1),
        leadCompany: z.string().optional(),
        leadEmail: z.string().email().optional(),
        leadPhone: z.string().optional(),
        leadInstagram: z.string().optional(),
        leadState: z.string().length(2),
        leadRelevanceScore: z.number().min(0).max(1).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const result = await database.insert(favoritedLeads).values({
        userId: ctx.user.id,
        leadName: input.leadName,
        leadCompany: input.leadCompany,
        leadEmail: input.leadEmail,
        leadPhone: input.leadPhone,
        leadInstagram: input.leadInstagram,
        leadState: input.leadState,
        leadRelevanceScore: input.leadRelevanceScore?.toString(),
        status: "new",
      });

      return { success: true, id: 0 }; // ID será gerado pelo banco de dados
    }),

  removeFavorite: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      await database
        .delete(favoritedLeads)
        .where(
          and(
            eq(favoritedLeads.id, input.id),
            eq(favoritedLeads.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  getFavorites: protectedProcedure
    .input(
      z.object({
        status: z.enum(["new", "contacted", "interested", "negotiating", "closed", "rejected"]).optional(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const conditions: any[] = [eq(favoritedLeads.userId, ctx.user.id)];
      if (input.status) {
        conditions.push(eq(favoritedLeads.status, input.status));
      }

      const results = await database
        .select()
        .from(favoritedLeads)
        .where(and(...conditions))
        .limit(input.limit)
        .offset(input.offset);

      return results;
    }),

  updateFavoriteStatus: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["new", "contacted", "interested", "negotiating", "closed", "rejected"]),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      await database
        .update(favoritedLeads)
        .set({
          status: input.status,
          notes: input.notes,
          contactedAt: input.status === "contacted" ? new Date() : undefined,
        })
        .where(
          and(
            eq(favoritedLeads.id, input.id),
            eq(favoritedLeads.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  // ============ HISTÓRICO DE BUSCAS ============

  addSearchHistory: protectedProcedure
    .input(
      z.object({
        searchQuery: z.string().min(1),
        selectedState: z.string().optional(),
        filters: z.record(z.any()).optional(),
        resultsCount: z.number().default(0),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      await database.insert(searchHistory).values({
        userId: ctx.user.id,
        searchQuery: input.searchQuery,
        selectedState: input.selectedState,
        filters: input.filters ? JSON.stringify(input.filters) : null,
        resultsCount: input.resultsCount,
      });

      return { success: true };
    }),

  getSearchHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const results = await database
        .select()
        .from(searchHistory)
        .where(eq(searchHistory.userId, ctx.user.id))
        .orderBy(searchHistory.createdAt)
        .limit(input.limit)
        .offset(input.offset);

      return results.map((item) => ({
        ...item,
        filters: item.filters ? JSON.parse(item.filters) : null,
      }));
    }),

  getSearchStats: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const results = await database
      .select()
      .from(searchHistory)
      .where(eq(searchHistory.userId, ctx.user.id));

    const totalSearches = results.length;
    const totalResults = results.reduce((sum, item) => sum + item.resultsCount, 0);
    const avgResultsPerSearch = totalSearches > 0 ? totalResults / totalSearches : 0;

    // Encontrar termos mais frequentes
    const queryFrequency: Record<string, number> = {};
    results.forEach((item) => {
      queryFrequency[item.searchQuery] = (queryFrequency[item.searchQuery] || 0) + 1;
    });

    const topQueries = Object.entries(queryFrequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([query, count]) => ({ query, count }));

    return {
      totalSearches,
      totalResults,
      avgResultsPerSearch: Math.round(avgResultsPerSearch * 100) / 100,
      topQueries,
    };
  }),

  clearSearchHistory: protectedProcedure.mutation(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    await database
      .delete(searchHistory)
      .where(eq(searchHistory.userId, ctx.user.id));

    return { success: true };
  }),
});
