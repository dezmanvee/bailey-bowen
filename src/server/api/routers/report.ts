import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

export const reportRouter = createTRPCRouter({
  // Fetch a single student's full report card data
  getStudentReport: publicProcedure
    .input(z.object({ studentId: z.string(), termId: z.string() }))
    .query(async ({ ctx, input }) => {
      
      // 1. Fetch Student Data + Results + Traits
      const studentData = await ctx.db.student.findUnique({
        where: { id: input.studentId },
        include: {
          results: {
            where: { termId: input.termId },
            include: { subject: true }, // Get subject names
          },
          ratings: {
            where: { termId: input.termId },
            include: { trait: true }, // Get trait names (Honesty, etc)
          },
          reportCards: {
            where: { termId: input.termId }, // Get remarks & attendance summary
          },
        },
      });

      if (!studentData) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Student not found" });
      }

      // 2. Fetch Class Averages for "Position" Calculation
      // (In a real app, you might cache this or calc it differently for performance)
      const allStudentsInTerm = await ctx.db.result.groupBy({
        by: ['studentId'],
        where: { termId: input.termId },
        _avg: {
          examScore: true, // Simplified average logic
          caScore: true
        }
      });
      
      // Calculate average for current student
      const totalScore = studentData.results.reduce((acc: any, curr: { caScore: any; examScore: any; }) => acc + curr.caScore + curr.examScore, 0);
      const average = studentData.results.length > 0 ? totalScore / studentData.results.length : 0;

      return {
        student: studentData,
        academic: {
          totalScore,
          average: average.toFixed(1),
          // We will calculate position on frontend or here using the util
        }
      };
    }),
});
