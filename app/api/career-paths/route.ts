import CareerPathModel from "@/models/CareerPath";
import { apiData, apiError } from "@/lib/api-response";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeCareerPath } from "@/lib/serializers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();
    const careerPaths = await CareerPathModel.find({}).sort({ name: 1 }).lean();
    return apiData(careerPaths.map((careerPath) => serializeCareerPath(careerPath)));
  } catch (error) {
    console.error("Failed to fetch career paths", error);
    return apiError("Unable to fetch career paths.", 500);
  }
}
