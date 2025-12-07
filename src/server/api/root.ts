import { reportRouter } from "~/server/api/routers/report";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  report: reportRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.report.getStudentReport({ studentId: '123', termId: '2023-2024-1' });
 *       ^? ReportCard
 */
export const createCaller = createCallerFactory(appRouter);
