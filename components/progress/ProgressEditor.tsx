"use client";

import { useEffect, useState } from "react";
import { API_ROUTES } from "@/api/routes";
import { PROGRESS_STATUSES, type ProgressDTO, type ProgressStatus } from "@/types";

type ProgressFormState = { resourceUrl: string; notes: string; projectTitle: string; projectUrl: string; status: ProgressStatus };
function toFormState(progress?: ProgressDTO): ProgressFormState {
  return { resourceUrl: progress?.resourceUrl ?? "", notes: progress?.notes ?? "", projectTitle: progress?.projectTitle ?? "", projectUrl: progress?.projectUrl ?? "", status: progress?.status ?? "Not Started" };
}
function errorMessageFromResponse(body: unknown, fallback: string) {
  if (!body || typeof body !== "object") return fallback;
  const maybeBody = body as { error?: string; details?: Array<{ path?: string; message?: string }> };
  const details = Array.isArray(maybeBody.details) ? maybeBody.details.map((detail) => `${detail.path ? `${detail.path}: ` : ""}${detail.message}`).join(" ") : "";
  return [maybeBody.error ?? fallback, details].filter(Boolean).join(" ");
}

export function ProgressEditor({ careerPathId, layerName, technologyName, progress, onSaved, onDeleted }: { careerPathId: string; layerName: string; technologyName: string; progress?: ProgressDTO; onSaved: (progress: ProgressDTO) => void; onDeleted: (progress: ProgressDTO) => void }) {
  const [form, setForm] = useState<ProgressFormState>(() => toFormState(progress));
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => { setForm(toFormState(progress)); }, [progress?._id, progress?.updatedAt]);
  function updateField<Key extends keyof ProgressFormState>(key: Key, value: ProgressFormState[Key]) { setForm((current) => ({ ...current, [key]: value })); }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setMessage(""); setIsSaving(true);
    try {
      const response = await fetch(API_ROUTES.progress, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ careerPathId, layerName, technologyName, ...form }) });
      const body = await response.json();
      if (!response.ok) throw new Error(errorMessageFromResponse(body, "Unable to save progress."));
      onSaved(body.data as ProgressDTO);
      setMessage("Progress saved.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to save progress.");
    } finally { setIsSaving(false); }
  }

  async function handleDelete() {
    if (!progress?._id) return;
    const confirmed = window.confirm(`Delete progress for ${technologyName}?`);
    if (!confirmed) return;
    setError(""); setMessage(""); setIsDeleting(true);
    try {
      const response = await fetch(API_ROUTES.progressById(progress._id), { method: "DELETE" });
      const body = await response.json();
      if (!response.ok) throw new Error(errorMessageFromResponse(body, "Unable to delete progress."));
      onDeleted(progress);
      setMessage("Progress deleted.");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete progress.");
    } finally { setIsDeleting(false); }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-4 rounded-2xl border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-slate-950/80">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm font-bold">Learning resource URL<input value={form.resourceUrl} onChange={(event) => updateField("resourceUrl", event.target.value)} placeholder="https://docs.docker.com/..." className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium outline-none focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100 dark:border-white/10 dark:bg-white/[0.04] dark:focus:ring-cyan-400/10" /></label>
        <label className="space-y-2 text-sm font-bold">Status<select value={form.status} onChange={(event) => updateField("status", event.target.value as ProgressStatus)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium outline-none focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100 dark:border-white/10 dark:bg-slate-950 dark:focus:ring-cyan-400/10">{PROGRESS_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
        <label className="space-y-2 text-sm font-bold">Project title<input value={form.projectTitle} onChange={(event) => updateField("projectTitle", event.target.value)} placeholder="Blue/green deployment demo" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium outline-none focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100 dark:border-white/10 dark:bg-white/[0.04] dark:focus:ring-cyan-400/10" /></label>
        <label className="space-y-2 text-sm font-bold">Project or evidence URL<input value={form.projectUrl} onChange={(event) => updateField("projectUrl", event.target.value)} placeholder="https://github.com/you/project" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium outline-none focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100 dark:border-white/10 dark:bg-white/[0.04] dark:focus:ring-cyan-400/10" /></label>
      </div>
      <label className="space-y-2 text-sm font-bold">Notes<textarea value={form.notes} onChange={(event) => updateField("notes", event.target.value)} rows={4} placeholder="What did you learn? What should you revisit?" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium outline-none focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100 dark:border-white/10 dark:bg-white/[0.04] dark:focus:ring-cyan-400/10" /></label>
      {error && <p className="rounded-xl bg-rose-100 px-4 py-3 text-sm font-semibold text-rose-700 dark:bg-rose-400/10 dark:text-rose-200">{error}</p>}
      {message && <p className="rounded-xl bg-emerald-100 px-4 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-200">{message}</p>}
      <div className="flex flex-col justify-between gap-3 sm:flex-row">
        <button type="submit" disabled={isSaving || isDeleting} className="interactive-ring rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-slate-950">{isSaving ? "Saving..." : "Save progress"}</button>
        {progress?._id && <button type="button" disabled={isSaving || isDeleting} onClick={handleDelete} className="interactive-ring rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm font-bold text-rose-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200">{isDeleting ? "Deleting..." : "Delete entry"}</button>}
      </div>
    </form>
  );
}
