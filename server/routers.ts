import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { bumpTokenVersion } from "./db";
import { cvRouter } from "./cv.router";
import { cvAIRouter } from "./cv.ai.router";
import { jobTrackerRouter } from "./jobTracker.router";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => {
      const user = opts.ctx.user;
      if (!user) return null;
      // Never expose passwordHash to the client
      const { passwordHash: _, ...safeUser } = user;
      return safeUser;
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      if (ctx.user) {
        try {
          await bumpTokenVersion(ctx.user.id);
        } catch (err) {
          console.error("[Auth] Failed to revoke session on logout:", err);
        }
      }
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    logoutAll: protectedProcedure.mutation(async ({ ctx }) => {
      await bumpTokenVersion(ctx.user.id);
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  cv: cvRouter,
  cvAI: cvAIRouter,
  jobTracker: jobTrackerRouter,
});

export type AppRouter = typeof appRouter;
