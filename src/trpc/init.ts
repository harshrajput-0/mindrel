import { initTRPC, TRPCError } from "@trpc/server";
import { cache } from "react";

import superjson from "superjson";
import { getSession } from "@/lib/auth/session";
import { getGuestId } from "@/lib/db/owner";

export const createTRPCContext = cache(async () => {
  const session = await getSession();
  const userId = session?.user.id ?? null;
  return {
    userId,
    ownerId: userId ?? (await getGuestId()),
  };
});

const t = initTRPC.context<Awaited<ReturnType<typeof createTRPCContext>>>().create({
  //  * @see https://trpc.io/docs/server/data-transformers
  transformer: superjson,
});

// Base router and procedure helpers
export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;
export const baseProcedure = t.procedure;

// Only for signed in user, ctx.userId is a string inside it
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.userId) throw new TRPCError({ code: "UNAUTHORIZED" });
  return next({ ctx: { ...ctx, userId: ctx.userId } });
});
