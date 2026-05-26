"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-2xl py-20 text-center">
      <div className="glass-card rounded-[2rem] p-8">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-cyan-600 dark:text-cyan-300">Something broke</p>
        <h1 className="mt-3 text-3xl font-black">SkillPath could not load this view.</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">Try again. If this keeps happening, check your environment variables and MongoDB connection.</p>
        <button onClick={() => reset()} className="interactive-ring mt-6 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-950">Try again</button>
      </div>
    </div>
  );
}
