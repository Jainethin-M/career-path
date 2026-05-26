"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { DashboardStats } from "@/types";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatusBadge } from "@/components/ui/StatusBadge";

function StatCard({ label, value, helper }: { label: string; value: string | number; helper: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-[2rem] p-6">
      <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-3 text-4xl font-black tracking-tight">{value}</p>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{helper}</p>
    </motion.div>
  );
}

export function DashboardClient({ name, stats }: { name: string; stats: DashboardStats }) {
  return (
    <div className="space-y-8">
      <section className="glass-card overflow-hidden rounded-[2.5rem] p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_18rem] lg:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.28em] text-cyan-600 dark:text-cyan-300">Dashboard</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Welcome back, {name.split(" ")[0]}.</h1>
            <p className="mt-4 max-w-2xl leading-7 text-slate-600 dark:text-slate-300">Your roadmap is a living portfolio. Keep adding evidence, projects, and notes as you move through each layer.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/career-paths" className="interactive-ring inline-flex justify-center rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-950">Track skills</Link>
              <Link href="/admin/upload" className="interactive-ring inline-flex justify-center rounded-2xl border border-slate-200 bg-white/70 px-5 py-3 text-sm font-bold text-slate-900 dark:border-white/10 dark:bg-white/10 dark:text-white">Upload roadmap JSON</Link>
            </div>
          </div>
          <div className="mx-auto grid h-56 w-56 place-items-center rounded-full bg-slate-100 p-3 dark:bg-white/10">
            <div className="grid h-full w-full place-items-center rounded-full" style={{ background: `conic-gradient(rgb(34 211 238) ${stats.completionPercentage * 3.6}deg, rgba(148, 163, 184, 0.25) 0deg)` }}>
              <div className="grid h-36 w-36 place-items-center rounded-full bg-white text-center shadow-soft dark:bg-slate-950">
                <div><p className="text-4xl font-black">{stats.completionPercentage}%</p><p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">complete</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        <StatCard label="Completed technologies" value={stats.completedTechnologies} helper="Skills marked as completed." />
        <StatCard label="In progress" value={stats.inProgressTechnologies} helper="Skills currently being learned." />
        <StatCard label="Total technologies" value={stats.totalTechnologies} helper="Across all available paths." />
      </section>

      <section className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
        <div className="glass-card rounded-[2rem] p-6">
          <h2 className="text-2xl font-black">Career path progress</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Completion by roadmap.</p>
          <div className="mt-6 space-y-5">
            {stats.careerProgress.length ? stats.careerProgress.map((career) => (
              <div key={career.careerPathId} className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div><p className="font-bold">{career.careerPathName}</p><p className="text-sm text-slate-500 dark:text-slate-400">{career.completedTechnologies}/{career.totalTechnologies} completed</p></div>
                  <span className="text-sm font-black">{career.completionPercentage}%</span>
                </div>
                <ProgressBar value={career.completionPercentage} />
              </div>
            )) : <p className="text-slate-600 dark:text-slate-300">No career paths yet. Upload a JSON roadmap to begin.</p>}
          </div>
        </div>

        <div className="glass-card rounded-[2rem] p-6">
          <h2 className="text-2xl font-black">Recently updated skills</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your latest learning activity.</p>
          <div className="mt-6 space-y-4">
            {stats.recentProgress.length ? stats.recentProgress.map((entry) => (
              <div key={entry._id} className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-start justify-between gap-3">
                  <div><p className="font-bold">{entry.technologyName}</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{entry.careerPathName ?? "Career path"} · {entry.layerName}</p></div>
                  <StatusBadge status={entry.status} />
                </div>
              </div>
            )) : <p className="leading-7 text-slate-600 dark:text-slate-300">No progress has been saved yet. Open a career path and update a technology to see it here.</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
