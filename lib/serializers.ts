import type { CareerLayer, CareerPathDTO, ProgressDTO, ProgressStatus } from "@/types";

type RawDocument = Record<string, unknown>;

function toId(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "toString" in value) return value.toString();
  return "";
}

function toISO(value: unknown): string | undefined {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value as string | number | Date);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function toLayerArray(value: unknown): CareerLayer[] {
  if (!Array.isArray(value)) return [];

  return value.map((layer) => {
    const rawLayer = layer as Record<string, unknown>;
    const technologies = Array.isArray(rawLayer.technologies)
      ? rawLayer.technologies.map((technology) => String(technology)).filter(Boolean)
      : [];

    return { name: String(rawLayer.name ?? ""), technologies };
  });
}

export function serializeCareerPath(document: unknown): CareerPathDTO {
  const doc = document as any;
  return {
    _id: toId(doc._id),
    name: String(doc.name ?? ""),
    description: doc.description ? String(doc.description) : "",
    layers: toLayerArray(doc.layers),
    createdAt: toISO(doc.createdAt),
    updatedAt: toISO(doc.updatedAt)
  };
}

export function serializeProgress(document: unknown): ProgressDTO {
  const doc = document as any;
  return {
    _id: toId(doc._id),
    userId: toId(doc.userId),
    careerPathId: toId(doc.careerPathId),
    layerName: String(doc.layerName ?? ""),
    technologyName: String(doc.technologyName ?? ""),
    resourceUrl: doc.resourceUrl ? String(doc.resourceUrl) : "",
    notes: doc.notes ? String(doc.notes) : "",
    projectTitle: doc.projectTitle ? String(doc.projectTitle) : "",
    projectUrl: doc.projectUrl ? String(doc.projectUrl) : "",
    status: (doc.status as ProgressStatus | undefined) ?? "Not Started",
    completionDate: toISO(doc.completionDate),
    createdAt: toISO(doc.createdAt),
    updatedAt: toISO(doc.updatedAt)
  };
}
