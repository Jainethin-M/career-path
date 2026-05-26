import "server-only";

import CareerPathModel from "@/models/CareerPath";
import ProgressModel from "@/models/Progress";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeCareerPath, serializeProgress } from "@/lib/serializers";
import type { CareerPathDTO, ProgressDTO } from "@/types";

export async function getCareerPaths(): Promise<CareerPathDTO[]> {
  await connectToDatabase();
  const careerPaths = await CareerPathModel.find({}).sort({ name: 1 }).lean();
  return careerPaths.map((careerPath) => serializeCareerPath(careerPath));
}

export async function getProgressForUser(userId: string): Promise<ProgressDTO[]> {
  await connectToDatabase();
  const progress = await ProgressModel.find({ userId }).sort({ updatedAt: -1 }).lean();
  return progress.map((entry) => serializeProgress(entry));
}
