import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);

export const adminSessionProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;
    const adminSessionHeader = ctx.req.headers['x-admin-session'];
    
    console.log("[adminSessionProcedure] Headers:", Object.keys(ctx.req.headers));
    console.log("[adminSessionProcedure] x-admin-session header:", adminSessionHeader);
    
    if (!adminSessionHeader) {
      console.error("[adminSessionProcedure] Erro: header x-admin-session nao encontrado");
      throw new TRPCError({ code: "UNAUTHORIZED", message: "Sessao de admin nao encontrada" });
    }

    try {
      const sessionStr = Array.isArray(adminSessionHeader) ? adminSessionHeader[0] : adminSessionHeader;
      const session = JSON.parse(sessionStr);
      
      console.log("[adminSessionProcedure] Session data:", session);
      
      // Validar se a sessao tem os dados necessarios
      if (!session.email || !session.isAdmin) {
        console.error("[adminSessionProcedure] Erro: sessao invalida", { email: session.email, isAdmin: session.isAdmin });
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Sessao de admin invalida" });
      }
      
      console.log("[adminSessionProcedure] Sessao valida");
      return next({ ctx });
    } catch (error) {
      console.error("[adminSessionProcedure] Erro ao processar:", error);
      throw new TRPCError({ code: "UNAUTHORIZED", message: "Sessao de admin invalida" });
    }
  }),
);
