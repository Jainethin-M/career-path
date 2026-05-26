import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { getCareerPaths, getProgressForUser } from "@/lib/data";
import { buildDashboardStats } from "@/lib/stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const [careerPaths, progress] = await Promise.all([getCareerPaths(), getProgressForUser(session.user.id)]);
  const stats = buildDashboardStats(careerPaths, progress);

  return <DashboardClient name={session.user.name ?? "Builder"} stats={stats} />;
}
