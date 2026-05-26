import type { CareerPathDTO, DashboardStats, ProgressDTO } from "@/types";

function progressKey(careerPathId: string, layerName: string, technologyName: string) {
  return `${careerPathId}::${layerName}::${technologyName}`;
}

function compareRecent(a: ProgressDTO, b: ProgressDTO) {
  const aTime = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
  const bTime = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
  return bTime - aTime;
}

export function buildDashboardStats(careerPaths: CareerPathDTO[], progress: ProgressDTO[]): DashboardStats {
  const progressByKey = new Map(
    progress.map((entry) => [progressKey(entry.careerPathId, entry.layerName, entry.technologyName), entry])
  );
  const careerNameById = new Map(careerPaths.map((careerPath) => [careerPath._id, careerPath.name]));

  const careerProgress = careerPaths.map((careerPath) => {
    const technologies = careerPath.layers.flatMap((layer) =>
      layer.technologies.map((technology) => ({ layerName: layer.name, technologyName: technology }))
    );
    const completedTechnologies = technologies.filter(
      (technology) =>
        progressByKey.get(progressKey(careerPath._id, technology.layerName, technology.technologyName))?.status === "Completed"
    ).length;
    const inProgressTechnologies = technologies.filter(
      (technology) =>
        progressByKey.get(progressKey(careerPath._id, technology.layerName, technology.technologyName))?.status === "In Progress"
    ).length;
    const totalTechnologies = technologies.length;

    return {
      careerPathId: careerPath._id,
      careerPathName: careerPath.name,
      totalTechnologies,
      completedTechnologies,
      inProgressTechnologies,
      completionPercentage: totalTechnologies ? Math.round((completedTechnologies / totalTechnologies) * 100) : 0
    };
  });

  const totalTechnologies = careerProgress.reduce((sum, career) => sum + career.totalTechnologies, 0);
  const completedTechnologies = careerProgress.reduce((sum, career) => sum + career.completedTechnologies, 0);
  const inProgressTechnologies = careerProgress.reduce((sum, career) => sum + career.inProgressTechnologies, 0);

  const recentProgress = [...progress]
    .sort(compareRecent)
    .slice(0, 6)
    .map((entry) => ({ ...entry, careerPathName: careerNameById.get(entry.careerPathId) }));

  return {
    totalTechnologies,
    completedTechnologies,
    inProgressTechnologies,
    completionPercentage: totalTechnologies ? Math.round((completedTechnologies / totalTechnologies) * 100) : 0,
    recentProgress,
    careerProgress
  };
}
