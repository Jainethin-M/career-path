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

export function serializeCareerPath(document: RawDocument): CareerPathDTO {
  return {
    _id: toId(document._id),
    name: String(document.name ?? ""),
    description: document.description ? String(document.description) : "",
    layers: toLayerArray(document.layers),
    createdAt: toISO(document.createdAt),
    updatedAt: toISO(document.updatedAt)
  };
}

export function serializeProgress(document: RawDocument): ProgressDTO {
  return {
    _id: toId(document._id),
    userId: toId(document.userId),
    careerPathId: toId(document.careerPathId),
    layerName: String(document.layerName ?? ""),
    technologyName: String(document.technologyName ?? ""),
    resourceUrl: document.resourceUrl ? String(document.resourceUrl) : "",
    notes: document.notes ? String(document.notes) : "",
    projectTitle: document.projectTitle ? String(document.projectTitle) : "",
    projectUrl: document.projectUrl ? String(document.projectUrl) : "",
    status: (document.status as ProgressStatus | undefined) ?? "Not Started",
    completionDate: toISO(document.completionDate),
    createdAt: toISO(document.createdAt),
    updatedAt: toISO(document.updatedAt)
  };
}
