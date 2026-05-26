import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { JsonUploadForm } from "@/components/admin/JsonUploadForm";
import { canUploadCareerPaths } from "@/lib/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function UploadPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const canUpload = canUploadCareerPaths(session);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-cyan-600 dark:text-cyan-300">Admin upload</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Upload a career path JSON file.</h1>
        <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Add structured domains, layers, and technologies to SkillPath. The API validates the JSON before saving it to MongoDB.</p>
      </div>
      {canUpload ? (
        <JsonUploadForm />
      ) : (
        <div className="glass-card rounded-[2rem] p-8">
          <h2 className="text-2xl font-black">Admin access required</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">This deployment is configured with REQUIRE_ADMIN_UPLOAD=true. Ask an admin to add your email to ADMIN_EMAILS, then sign out and sign in again.</p>
          <Link href="/dashboard" className="interactive-ring mt-6 inline-flex rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-950">Back to dashboard</Link>
        </div>
      )}
    </div>
  );
}
