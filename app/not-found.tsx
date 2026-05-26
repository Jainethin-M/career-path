import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl py-20 text-center">
      <div className="glass-card rounded-[2rem] p-8">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-cyan-600 dark:text-cyan-300">404</p>
        <h1 className="mt-3 text-3xl font-black">This path does not exist.</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">Head back to your SkillPath dashboard.</p>
        <Link href="/dashboard" className="interactive-ring mt-6 inline-flex rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-950">Go to dashboard</Link>
      </div>
    </div>
  );
}
