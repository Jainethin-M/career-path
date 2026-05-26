import { auth } from "@/auth";
import CareerPathModel from "@/models/CareerPath";
import { apiError } from "@/lib/api-response";
import { canUploadCareerPaths } from "@/lib/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeCareerPath } from "@/lib/serializers";
import { careerPathBulkUploadSchema, flattenZodError } from "@/lib/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return apiError("You must be signed in to upload career paths.", 401);
  if (!canUploadCareerPaths(session)) return apiError("Only admins can upload career paths on this deployment.", 403);

  let body: unknown;
  try { body = await request.json(); } catch { return apiError("Request body must be valid JSON.", 400); }

  const parsed = careerPathBulkUploadSchema.safeParse(body);
  if (!parsed.success) return apiError("Invalid career path JSON structure.", 422, flattenZodError(parsed.error));

  const careerPaths = Array.isArray(parsed.data) ? parsed.data : [parsed.data];

  try {
    await connectToDatabase();
    const savedCareerPaths = [];

    for (const careerPath of careerPaths) {
      const savedDoc = await CareerPathModel.findOneAndUpdate(
        { name: careerPath.name },
        { $set: { name: careerPath.name, description: careerPath.description ?? "", layers: careerPath.layers } },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );

      if (!savedDoc) throw new Error(`Career path ${careerPath.name} was not saved.`);
      const saved = typeof (savedDoc as any).toObject === "function" ? (savedDoc as any).toObject() : savedDoc;
      savedCareerPaths.push(serializeCareerPath(saved));
    }

    return Response.json({ data: savedCareerPaths, count: savedCareerPaths.length }, { status: 201 });
  } catch (error) {
    console.error("Failed to upload career path", error);
    return apiError("Unable to save career path JSON.", 500);
  }
}
