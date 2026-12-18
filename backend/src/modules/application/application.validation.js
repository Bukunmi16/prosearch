
import { z } from "zod";

export const createApplicationSchema = z.object({
  body: z.object({
    job: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid job ID"),
    coverLetter: z.string().trim().max(3000).optional(),
  }),
});

export const updateApplicationStatusSchema = z.object({
  body: z.object({
    status: z.enum([
      "reviewing",
      "shortlisted",
      "rejected",
      "accepted",
    ]),
  }),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid application ID"),
  }),
});
