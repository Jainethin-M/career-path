import mongoose, { Schema, type Model, type Types } from "mongoose";
import type { ProgressStatus } from "@/types";
import { PROGRESS_STATUSES } from "@/types";

export interface IProgress {
  userId: Types.ObjectId;
  careerPathId: Types.ObjectId;
  layerName: string;
  technologyName: string;
  resourceUrl?: string;
  notes?: string;
  projectTitle?: string;
  projectUrl?: string;
  status: ProgressStatus;
  completionDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProgressSchema = new Schema<IProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    careerPathId: { type: Schema.Types.ObjectId, ref: "CareerPath", required: true, index: true },
    layerName: { type: String, required: true, trim: true },
    technologyName: { type: String, required: true, trim: true },
    resourceUrl: { type: String, default: "", trim: true },
    notes: { type: String, default: "", trim: true },
    projectTitle: { type: String, default: "", trim: true },
    projectUrl: { type: String, default: "", trim: true },
    status: { type: String, enum: PROGRESS_STATUSES as unknown as string[], default: PROGRESS_STATUSES[0], index: true },
    completionDate: { type: Date }
  },
  { timestamps: true }
);

ProgressSchema.index(
  { userId: 1, careerPathId: 1, layerName: 1, technologyName: 1 },
  { unique: true }
);

const ProgressModel =
  (mongoose.models.Progress as Model<IProgress> | undefined) ?? mongoose.model<IProgress>("Progress", ProgressSchema);

export default ProgressModel;
