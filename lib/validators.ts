import { z } from "zod";
import { PROGRESS_STATUSES } from "@/types";

const optionalTrimmedText = (maxLength: number) =>
  z.preprocess(
    (value) => (typeof value === "string" ? value.trim() : value),
    z.string().max(maxLength).optional()
  );

const optionalUrl = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : value),
  z.union([z.literal(""), z.string().url("Enter a valid URL.").max(800)]).optional()
);

const optionalDate = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.coerce.date().optional()
);

const careerLayerUploadSchema = z
  .object({
    name: z.string().trim().min(1, "Layer name is required.").max(120),
    technologies: z
      .array(z.string().trim().min(1).max(120))
      .min(1, "At least one technology is required.")
      .max(80)
      .transform((technologies) => Array.from(new Set(technologies.map((technology) => technology.trim()))))
  })
  .strict();

export const careerPathUploadSchema = z
  .object({
    name: z.string().trim().min(2, "Career path name is required.").max(120),
    description: z.string().trim().max(700).optional().default(""),
    layers: z.array(careerLayerUploadSchema).min(1, "At least one layer is required.").max(40)
  })
  .strict();

export const careerPathBulkUploadSchema = z.union([
  careerPathUploadSchema,
  z.array(careerPathUploadSchema).min(1).max(50)
]);

export const progressStatusSchema = z.enum(PROGRESS_STATUSES);

export const progressCreateSchema = z
  .object({
    careerPathId: z.string().trim().min(1),
    layerName: z.string().trim().min(1).max(120),
    technologyName: z.string().trim().min(1).max(120),
    resourceUrl: optionalUrl,
    notes: optionalTrimmedText(3000),
    projectTitle: optionalTrimmedText(180),
    projectUrl: optionalUrl,
    status: progressStatusSchema.default("Not Started"),
    completionDate: optionalDate
  })
  .strict();

export const progressPatchSchema = z
  .object({
    resourceUrl: optionalUrl,
    notes: optionalTrimmedText(3000),
    projectTitle: optionalTrimmedText(180),
    projectUrl: optionalUrl,
    status: progressStatusSchema.optional(),
    completionDate: optionalDate
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, "At least one field is required.");

export function flattenZodError(error: z.ZodError) {
  return error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));
}
