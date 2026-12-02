import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getCVById } from "./db";

async function assertOwnsCv(cvId: number, userId: number) {
  const cv = await getCVById(cvId);
  if (!cv || cv.userId !== userId) {
    throw new TRPCError({ code: "FORBIDDEN", message: "CV tidak ditemukan" });
  }
}

const optDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal harus berformat YYYY-MM-DD")
  .optional()
  .nullable();
import { protectedProcedure, router } from "./_core/trpc";
import {
  getJobApplicationsByUserId,
  createJobApplication,
  updateJobApplication,
  deleteJobApplication,
} from "./db";

export const jobTrackerRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return getJobApplicationsByUserId(ctx.user.id);
  }),

  create: protectedProcedure
    .input(
      z.object({
        companyName: z.string().min(1, "Nama perusahaan wajib diisi"),
        jobTitle: z.string().min(1, "Posisi pekerjaan wajib diisi"),
        location: z.string().optional().nullable(),
        jobUrl: z.string().optional().nullable(),
        status: z.enum(["applied", "screening", "interview", "offer", "rejected"]).default("applied"),
        appliedDate: optDate,
        followUpDate: optDate,
        notes: z.string().optional().nullable(),
        salaryExpectation: z.string().optional().nullable(),
        cvId: z.number().optional().nullable(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (input.cvId) await assertOwnsCv(input.cvId, ctx.user.id);
      return createJobApplication({
        userId: ctx.user.id,
        companyName: input.companyName,
        jobTitle: input.jobTitle,
        location: input.location ?? null,
        jobUrl: input.jobUrl ?? null,
        status: input.status,
        appliedDate: input.appliedDate || new Date().toISOString().split("T")[0],
        followUpDate: input.followUpDate || null,
        notes: input.notes ?? null,
        salaryExpectation: input.salaryExpectation ?? null,
        cvId: input.cvId ?? null,
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        companyName: z.string().optional(),
        jobTitle: z.string().optional(),
        location: z.string().optional().nullable(),
        jobUrl: z.string().optional().nullable(),
        status: z.enum(["applied", "screening", "interview", "offer", "rejected"]).optional(),
        appliedDate: optDate,
        followUpDate: optDate,
        notes: z.string().optional().nullable(),
        salaryExpectation: z.string().optional().nullable(),
        cvId: z.number().optional().nullable(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      if (data.cvId) await assertOwnsCv(data.cvId, ctx.user.id);
      return updateJobApplication(id, ctx.user.id, data);
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return deleteJobApplication(input.id, ctx.user.id);
    }),
});
