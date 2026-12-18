
import { z } from "zod";

const futureDate = z.coerce.date().refine(
  (date) => date.getTime() > Date.now(),
  "Application deadline must be in the future"
);

const jobFields = {
  title: z.string().trim().min(3).max(150),
  department: z.string().trim().max(100).optional(),
  description: z.string().trim().min(20),
  responsibilities: z.array(z.string().trim().min(1)).optional(),
  requirements: z.array(z.string().trim().min(1)).optional(),
  qualifications: z.array(z.string().trim().min(1)).optional(),
  experience: z.string().trim().optional(),

  employmentType: z.enum([
    "full-time",
    "part-time",
    "contract",
    "temporary",
    "internship",
  ]),

  workplaceType: z.enum([
    "on-site",
    "remote",
    "hybrid",
  ]),

  location: z.string().trim().min(2),

  salary: z.object({
    min: z.number().nonnegative().optional(),
    max: z.number().nonnegative().optional(),
    currency: z.string().trim().length(3).optional(),
  }).strict().optional(),

  applicationDeadline: futureDate,
};

export const createJobSchema = z.object({
  body: z.object(jobFields).strict().superRefine(
    (data, ctx) => {
      if (
        data.salary?.min !== undefined &&
        data.salary?.max !== undefined &&
        data.salary.max < data.salary.min
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["salary", "max"],
          message: "Maximum salary cannot be lower than minimum salary",
        });
      }
    }
  ),
});

const updateFields = Object.fromEntries(
  Object.entries(jobFields).map(([key, schema]) => [
    key,
    schema.optional(),
  ])
);

export const updateJobSchema = z.object({
  body: z.object(updateFields).strict().refine(
    (data) => Object.keys(data).length > 0,
    "Provide at least one field to update"
  ).superRefine((data, ctx) => {
    if (
      data.salary?.min !== undefined &&
      data.salary?.max !== undefined &&
      data.salary.max < data.salary.min
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["salary", "max"],
        message: "Maximum salary cannot be lower than minimum salary",
      });
    }
  }),
});
