import { z } from "zod";

const organisationTypes = [
  "hospital",
  "clinic",
  "laboratory",
  "pharmacy",
  "diagnostic-centre",
  "research-centre",
  "other",
];

const organisationFields = {
  organisationName: z.string().trim().min(2).max(150),
  organisationType: z.enum(organisationTypes),
  otherOrganisationType: z.string().trim().optional(),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().min(7).max(20),
  password: z.string().min(8),
  description: z.string().trim().max(1000).optional(),
  address: z.string().trim().min(3),
  city: z.string().trim().min(2),
  state: z.string().trim().min(2),
  country: z.string().trim().min(2),
  website: z.string().trim().optional(),
};

const registerBodySchema = z
  .object(organisationFields)
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.organisationType === "other" &&
      !data.otherOrganisationType
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["otherOrganisationType"],
        message: "Please specify the organisation type",
      });
    }
  });

const updateBodySchema = z
  .object({
    organisationName: organisationFields.organisationName.optional(),
    organisationType: organisationFields.organisationType.optional(),
    otherOrganisationType: organisationFields.otherOrganisationType.optional(),
    phone: organisationFields.phone.optional(),
    description: organisationFields.description,
    address: organisationFields.address.optional(),
    city: organisationFields.city.optional(),
    state: organisationFields.state.optional(),
    country: organisationFields.country.optional(),
    website: organisationFields.website,
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Provide at least one field to update"
  )
  .superRefine((data, ctx) => {
    if (
      data.organisationType === "other" &&
      !data.otherOrganisationType
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["otherOrganisationType"],
        message: "Please specify the organisation type",
      });
    }
  });

export const registerOrganisationSchema = z.object({
  body: registerBodySchema,
});

export const updateOrganisationSchema = z.object({
  body: updateBodySchema,
});

export const loginOrganisationSchema = z.object({
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1),
  }).strict(),
});

export const reasonSchema = z.object({
  body: z.object({
    reason: z.string().trim().min(5, "Reason must be at least 5 characters").max(500),
  }),
});