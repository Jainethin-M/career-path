import mongoose, { Schema, type Model } from "mongoose";

export interface ICareerLayer {
  name: string;
  technologies: string[];
}

export interface ICareerPath {
  name: string;
  description?: string;
  layers: ICareerLayer[];
  createdAt: Date;
  updatedAt: Date;
}

const CareerLayerSchema = new Schema<ICareerLayer>(
  {
    name: { type: String, required: true, trim: true },
    technologies: { type: [String], required: true, default: [] }
  },
  { _id: false }
);

const CareerPathSchema = new Schema<ICareerPath>(
  {
    name: { type: String, required: true, unique: true, trim: true, index: true },
    description: { type: String, default: "", trim: true },
    layers: { type: [CareerLayerSchema], required: true, default: [] }
  },
  { timestamps: true }
);

// `name` already has `unique: true` in the schema definition above.
// Avoid duplicate index declarations which cause Mongoose warnings.

const CareerPathModel =
  (mongoose.models.CareerPath as Model<ICareerPath> | undefined) ??
  mongoose.model<ICareerPath>("CareerPath", CareerPathSchema);

export default CareerPathModel;
