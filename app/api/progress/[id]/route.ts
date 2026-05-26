import { type NextRequest } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import ProgressModel from "@/models/Progress";
import { apiData, apiError } from "@/lib/api-response";
import { connectToDatabase } from "@/lib/mongodb";
import { removeUndefined } from "@/lib/object";
import { serializeProgress } from "@/lib/serializers";
import { flattenZodError, progressPatchSchema } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isValidObjectId(id: string) { return mongoose.Types.ObjectId.isValid(id); }

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) return apiError("You must be signed in to update progress.", 401);

  const { id } = await context.params;
  if (!isValidObjectId(id)) return apiError("Invalid progress id.", 400);

  let body: unknown;
  try { body = await request.json(); } catch { return apiError("Request body must be valid JSON.", 400); }

  const parsed = progressPatchSchema.safeParse(body);
  if (!parsed.success) return apiError("Invalid progress update payload.", 422, flattenZodError(parsed.error));

  const data = parsed.data;

  try {
    await connectToDatabase();
    const fieldsToSet = removeUndefined({
      resourceUrl: data.resourceUrl,
      notes: data.notes,
      projectTitle: data.projectTitle,
      projectUrl: data.projectUrl,
      status: data.status
    });
    const update: Record<string, unknown> = { $set: fieldsToSet };

    if (data.status === "Completed") fieldsToSet.completionDate = data.completionDate ?? new Date();
    else if (data.status && data.status !== "Completed") update.$unset = { completionDate: "" };
    else if (data.completionDate) fieldsToSet.completionDate = data.completionDate;

    const updatedDoc = await ProgressModel.findOneAndUpdate(
      { _id: id, userId: session.user.id },
      update,
      { returnDocument: "after" }
    );

    if (!updatedDoc) return apiError("Progress entry not found.", 404);
    const updatedProgress = typeof (updatedDoc as any).toObject === "function" ? (updatedDoc as any).toObject() : updatedDoc;
    return apiData(serializeProgress(updatedProgress));
  } catch (error) {
    console.error("Failed to update progress", error);
    return apiError("Unable to update progress.", 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) return apiError("You must be signed in to delete progress.", 401);

  const { id } = await context.params;
  if (!isValidObjectId(id)) return apiError("Invalid progress id.", 400);

  try {
    await connectToDatabase();
    const deletedProgress = await ProgressModel.findOneAndDelete({ _id: id, userId: session.user.id }).lean();
    if (!deletedProgress) return apiError("Progress entry not found.", 404);
    return apiData({ deleted: true });
  } catch (error) {
    console.error("Failed to delete progress", error);
    return apiError("Unable to delete progress.", 500);
  }
}
