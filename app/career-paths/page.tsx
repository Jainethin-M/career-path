import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { CareerPathExplorer } from "@/components/career/CareerPathExplorer";
import { getCareerPaths, getProgressForUser } from "@/lib/data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function CareerPathsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const [careerPaths, progress] = await Promise.all([getCareerPaths(), getProgressForUser(session.user.id)]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.28em] text-cyan-600 dark:text-cyan-300">Career explorer</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Choose a path, track each skill.</h1>
          <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Expand domains into layers, open each technology, and attach the resources, notes, and projects that prove your progress.</p>
        </div>
      </div>
      <CareerPathExplorer careerPaths={careerPaths} initialProgress={progress} />
    </div>
  );
}
