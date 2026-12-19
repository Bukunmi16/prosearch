import { z } from "zod";

const directoryQuery = z.object({
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const getUsersSchema = z.object({
  query: directoryQuery.extend({
    role: z.enum(["user", "admin"]).optional(),
    isActive: z.enum(["true", "false"]).optional(),
  }),
});

export const getOrganisationsSchema = z.object({
  query: directoryQuery.extend({
    verificationStatus: z
      .enum(["pending", "verified", "rejected"])
      .optional(),
    isActive: z.enum(["true", "false"]).optional(),
    organisationType: z.string().trim().optional(),
  }),
});

export const getJobsSchema = z.object({
  query: directoryQuery.extend({
    status: z.enum(["open", "closed"]).optional(),
  }),
});

export const getProfessionalProfilesSchema = z.object({
  query: directoryQuery.extend({
    verificationStatus: z
      .enum(["pending", "verified", "rejected"])
      .optional(),
  }),
});