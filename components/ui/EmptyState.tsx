import Link from "next/link";

export function EmptyState() {
  return (
    <div className="glass-card rounded-[2rem] p-8 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.28em] text-cyan-600 dark:text-cyan-300">No career paths yet</p>
      <h2 className="mt-3 text-2xl font-black">Upload or seed your first roadmap.</h2>
      <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-300">SkillPath needs structured career path JSON before progress can be tracked. Use the upload page or run the seed script.</p>
      <Link href="/admin/upload" className="interactive-ring mt-6 inline-flex rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-950">Upload JSON</Link>
    </div>
  );
}
