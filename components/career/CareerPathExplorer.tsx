"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import type { CareerPathDTO, ProgressDTO, ProgressStatus } from "@/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProgressEditor } from "@/components/progress/ProgressEditor";

function makeProgressKey(careerPathId: string, layerName: string, technologyName: string) {
  return `${careerPathId}::${layerName}::${technologyName}`;
}
function toggleSetValue(values: Set<string>, value: string) {
  const next = new Set(values);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}
function countPathProgress(careerPath: CareerPathDTO, progressByKey: Map<string, ProgressDTO>) {
  const technologies = careerPath.layers.flatMap((layer) => layer.technologies.map((technology) => ({ layerName: layer.name, technologyName: technology })));
  const completed = technologies.filter((technology) => progressByKey.get(makeProgressKey(careerPath._id, technology.layerName, technology.technologyName))?.status === "Completed").length;
  const inProgress = technologies.filter((technology) => progressByKey.get(makeProgressKey(careerPath._id, technology.layerName, technology.technologyName))?.status === "In Progress").length;
  return { total: technologies.length, completed, inProgress, percentage: technologies.length ? Math.round((completed / technologies.length) * 100) : 0 };
}

export function CareerPathExplorer({ careerPaths, initialProgress }: { careerPaths: CareerPathDTO[]; initialProgress: ProgressDTO[] }) {
  const [query, setQuery] = useState("");
  const [expandedPaths, setExpandedPaths] = useState(() => new Set(careerPaths[0]?._id ? [careerPaths[0]._id] : []));
  const [expandedLayers, setExpandedLayers] = useState<Set<string>>(new Set());
  const [activeEditorKey, setActiveEditorKey] = useState<string | null>(null);
  const [progressByKey, setProgressByKey] = useState(() => new Map(initialProgress.map((progress) => [makeProgressKey(progress.careerPathId, progress.layerName, progress.technologyName), progress])));

  const filteredCareerPaths = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return careerPaths;
    return careerPaths.filter((careerPath) => {
      const pathText = [careerPath.name, careerPath.description ?? "", ...careerPath.layers.flatMap((layer) => [layer.name, ...layer.technologies])].join(" ").toLowerCase();
      return pathText.includes(normalizedQuery);
    });
  }, [careerPaths, query]);

  function upsertProgress(progress: ProgressDTO) {
    setProgressByKey((current) => {
      const next = new Map(current);
      next.set(makeProgressKey(progress.careerPathId, progress.layerName, progress.technologyName), progress);
      return next;
    });
  }

  function deleteProgress(progress: ProgressDTO) {
    setProgressByKey((current) => {
      const next = new Map(current);
      next.delete(makeProgressKey(progress.careerPathId, progress.layerName, progress.technologyName));
      return next;
    });
    setActiveEditorKey(null);
  }

  if (!careerPaths.length) return <EmptyState />;

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-[2rem] p-4">
        <label className="sr-only" htmlFor="career-search">Search paths</label>
        <input id="career-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search domains, layers, or technologies..." className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm font-medium outline-none transition placeholder:text-slate-400 focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100 dark:border-white/10 dark:bg-slate-950/70 dark:focus:ring-cyan-400/10" />
      </div>

      <div className="grid gap-5">
        {filteredCareerPaths.map((careerPath) => {
          const isExpanded = expandedPaths.has(careerPath._id);
          const counts = countPathProgress(careerPath, progressByKey);
          return (
            <motion.article key={careerPath._id} layout className="glass-card overflow-hidden rounded-[2rem]" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <button type="button" onClick={() => setExpandedPaths((current) => toggleSetValue(current, careerPath._id))} className="flex w-full flex-col gap-4 p-5 text-left sm:p-6">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-3"><h2 className="text-2xl font-black">{careerPath.name}</h2><span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-black text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-200">{counts.percentage}% complete</span></div>
                    <p className="mt-2 max-w-3xl leading-7 text-slate-600 dark:text-slate-300">{careerPath.description || "A structured roadmap with layered skills and tools."}</p>
                  </div>
                  <div className="text-sm font-bold text-slate-500 dark:text-slate-400">{isExpanded ? "Collapse" : "Expand"}</div>
                </div>
                <ProgressBar value={counts.percentage} />
                <p className="text-sm text-slate-500 dark:text-slate-400">{counts.completed} completed · {counts.inProgress} in progress · {counts.total} total technologies</p>
              </button>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="space-y-4 border-t border-slate-200/80 p-5 dark:border-white/10 sm:p-6">
                      {careerPath.layers.map((layer) => {
                        const layerKey = `${careerPath._id}::${layer.name}`;
                        const layerExpanded = expandedLayers.has(layerKey);
                        return (
                          <div key={layerKey} className="rounded-[1.5rem] border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                            <button type="button" onClick={() => setExpandedLayers((current) => toggleSetValue(current, layerKey))} className="flex w-full items-center justify-between gap-4 text-left">
                              <div><h3 className="text-lg font-black">{layer.name}</h3><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{layer.technologies.length} technologies</p></div>
                              <span className="text-sm font-bold text-slate-500 dark:text-slate-400">{layerExpanded ? "Hide" : "Show"}</span>
                            </button>
                            <AnimatePresence initial={false}>
                              {layerExpanded && (
                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                  <div className="mt-4 grid gap-3">
                                    {layer.technologies.map((technology) => {
                                      const key = makeProgressKey(careerPath._id, layer.name, technology);
                                      const progress = progressByKey.get(key);
                                      const status = (progress?.status ?? "Not Started") as ProgressStatus;
                                      const isEditorOpen = activeEditorKey === key;
                                      return (
                                        <div key={key} className="rounded-2xl bg-slate-50/80 p-3 dark:bg-slate-950/60">
                                          <button type="button" onClick={() => setActiveEditorKey(isEditorOpen ? null : key)} className="interactive-ring flex w-full flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left dark:border-white/10 dark:bg-white/[0.04] sm:flex-row sm:items-center">
                                            <div><p className="font-black">{technology}</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Add resources, notes, evidence, and status.</p></div>
                                            <StatusBadge status={status} />
                                          </button>
                                          <AnimatePresence initial={false}>
                                            {isEditorOpen && (
                                              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                                <ProgressEditor careerPathId={careerPath._id} layerName={layer.name} technologyName={technology} progress={progress} onSaved={upsertProgress} onDeleted={deleteProgress} />
                                              </motion.div>
                                            )}
                                          </AnimatePresence>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
