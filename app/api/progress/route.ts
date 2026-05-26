import { type NextRequest } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import CareerPathModel from "@/models/CareerPath";
import ProgressModel from "@/models/Progress";
import { apiData, apiError } from "@/lib/api-response";
import { connectToDatabase } from "@/lib/mongodb";
import { removeUndefined } from "@/lib/object";
import { serializeProgress } from "@/lib/serializers";
import { flattenZodError, progressCreateSchema } from "@/lib/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isValidObjectId(id: string) { return mongoose.Types.ObjectId.isValid(id); }

async function validateTechnology(careerPathId: string, layerName: string, technologyName: string) {
  const careerPath = await CareerPathModel.findById(careerPathId).lean();
  if (!careerPath) return "Career path not found.";
  const layer = careerPath.layers.find((candidate) => candidate.name === layerName);
  if (!layer) return "Layer does not exist in this career path.";
  if (!layer.technologies.includes(technologyName)) return "Technology does not exist in this layer.";
  return null;
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiError("You must be signed in to view progress.", 401);

  const careerPathId = request.nextUrl.searchParams.get("careerPathId");
  if (careerPathId && !isValidObjectId(careerPathId)) return apiError("Invalid career path id.", 400);

  try {
    await connectToDatabase();
    const query: Record<string, unknown> = { userId: session.user.id };
    if (careerPathId) query.careerPathId = careerPathId;
    const progress = await ProgressModel.find(query).sort({ updatedAt: -1 }).lean();
    return apiData(progress.map((entry) => serializeProgress(entry)));
  } catch (error) {
    console.error("Failed to fetch progress", error);
    return apiError("Unable to fetch progress.", 500);
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return apiError("You must be signed in to save progress.", 401);

  let body: unknown;
  try { body = await request.json(); } catch { return apiError("Request body must be valid JSON.", 400); }

  const parsed = progressCreateSchema.safeParse(body);
  if (!parsed.success) return apiError("Invalid progress payload.", 422, flattenZodError(parsed.error));

  const data = parsed.data;
  if (!isValidObjectId(data.careerPathId)) return apiError("Invalid career path id.", 400);

  try {
    await connectToDatabase();
    const validationError = await validateTechnology(data.careerPathId, data.layerName, data.technologyName);
    if (validationError) return apiError(validationError, 400);

    const fieldsToSet = removeUndefined({
      resourceUrl: data.resourceUrl,
      notes: data.notes,
      projectTitle: data.projectTitle,
      projectUrl: data.projectUrl,
      status: data.status
    });

    const update: Record<string, unknown> = {
      $set: fieldsToSet,
      $setOnInsert: {
        userId: session.user.id,
        careerPathId: data.careerPathId,
        layerName: data.layerName,
        technologyName: data.technologyName
      }
    };

    if (data.status === "Completed") fieldsToSet.completionDate = data.completionDate ?? new Date();
    else update.$unset = { completionDate: "" };

    const savedDoc = await ProgressModel.findOneAndUpdate(
      { userId: session.user.id, careerPathId: data.careerPathId, layerName: data.layerName, technologyName: data.technologyName },
      update,
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    if (!savedDoc) return apiError("Progress could not be saved.", 500);
    const savedProgress = typeof (savedDoc as any).toObject === "function" ? (savedDoc as any).toObject() : savedDoc;
    return apiData(serializeProgress(savedProgress), 201);
  } catch (error) {
    console.error("Failed to save progress", error);
    return apiError("Unable to save progress.", 500);
  }
}
