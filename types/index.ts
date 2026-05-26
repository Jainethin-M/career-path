export const PROGRESS_STATUSES = ["Not Started", "In Progress", "Completed"] as const;

export type ProgressStatus = (typeof PROGRESS_STATUSES)[number];
export type UserRole = "user" | "admin";

export interface CareerLayer {
  name: string;
  technologies: string[];
}

export interface CareerPathDTO {
  _id: string;
  name: string;
  description?: string;
  layers: CareerLayer[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ProgressDTO {
  _id: string;
  userId: string;
  careerPathId: string;
  layerName: string;
  technologyName: string;
  resourceUrl?: string;
  notes?: string;
  projectTitle?: string;
  projectUrl?: string;
  status: ProgressStatus;
  completionDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProgressWithPath extends ProgressDTO {
  careerPathName?: string;
}

export interface CareerPathProgress {
  careerPathId: string;
  careerPathName: string;
  totalTechnologies: number;
  completedTechnologies: number;
  inProgressTechnologies: number;
  completionPercentage: number;
}

export interface DashboardStats {
  totalTechnologies: number;
  completedTechnologies: number;
  inProgressTechnologies: number;
  completionPercentage: number;
  recentProgress: ProgressWithPath[];
  careerProgress: CareerPathProgress[];
}
