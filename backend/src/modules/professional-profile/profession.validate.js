
import { z } from "zod";

const qualificationSchema = z.object({
  title: z.string().min(1, "Qualification title is required"),
  institution: z.string().min(1, "Institution is required"),
  year: z.number().int().positive(),
}).strict();

const experienceSchema = z.object({
  organisation: z.string().min(1, "Organisation is required"),
  position: z.string().min(1, "Position is required"),
  years: z.number().min(0),
}).strict();

const profileFields = {
  profession: z.string().min(1),
  specialization: z.string().optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  bio: z.string().optional(),
  qualifications: z.array(qualificationSchema).optional(),
  experience: z.array(experienceSchema).optional(),
  licenseNumber: z.string().optional(),
};

// Create profile
export const createProfileSchema = z.object({
  body: z.object({
    ...profileFields,
    profession: z.string().min(1, "Profession is required"),
  }).strict(),
});

// Update profile
export const updateProfileSchema = z.object({
  body: z.object(profileFields)
    .strict()
    .refine(
      (data) => Object.keys(data).length > 0,
      "Provide at least one field to update"
    ),
});

// Get profile by ID
export const getProfileByIdSchema = z.object({
  params: z.object({
    id: z.string().regex(
      /^[0-9a-fA-F]{24}$/,
      "Invalid profile ID"
    ),
  }),
});

export const reasonSchema = z.object({
  body: z.object({
    reason: z.string().trim().min(5, "Reason must be at least 5 characters").max(500),
  }),
});
