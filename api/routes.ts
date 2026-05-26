export const API_ROUTES = {
  careerPaths: "/api/career-paths",
  uploadCareerPaths: "/api/admin/career-paths/upload",
  progress: "/api/progress",
  progressById: (id: string) => `/api/progress/${id}`
} as const;
