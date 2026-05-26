import dotenv from "dotenv";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import CareerPathModel from "../models/CareerPath";
import { careerPathBulkUploadSchema } from "../lib/validators";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const filePath = path.join(__dirname, "..", "data", "sample-career-paths.json");

async function main() {
  const { connectToDatabase } = await import("../lib/mongodb");
  const rawJson = await readFile(filePath, "utf8");
  const parsedJson = JSON.parse(rawJson);
  const parsed = careerPathBulkUploadSchema.parse(parsedJson);
  const careerPaths = Array.isArray(parsed) ? parsed : [parsed];

  await connectToDatabase();

  for (const careerPath of careerPaths) {
    await CareerPathModel.findOneAndUpdate(
      { name: careerPath.name },
      {
        $set: {
          name: careerPath.name,
          description: careerPath.description ?? "",
          layers: careerPath.layers
        }
      },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true
      }
    );

    console.log(`Seeded ${careerPath.name}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
