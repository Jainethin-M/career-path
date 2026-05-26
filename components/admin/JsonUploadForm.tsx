"use client";

import { useState } from "react";
import { API_ROUTES } from "@/api/routes";
import type { CareerPathDTO } from "@/types";

const sampleJson = JSON.stringify({ name: "Cyber Security", description: "Security learning path from reconnaissance to persistence.", layers: [{ name: "Reconnaissance", technologies: ["Nmap", "Shodan", "WHOIS"] }] }, null, 2);
function buildErrorMessage(body: unknown, fallback: string) {
  if (!body || typeof body !== "object") return fallback;
  const maybeBody = body as { error?: string; details?: Array<{ path?: string; message?: string }> };
  const details = Array.isArray(maybeBody.details) ? maybeBody.details.map((detail) => `${detail.path ? `${detail.path}: ` : ""}${detail.message}`).join(" ") : "";
  return [maybeBody.error ?? fallback, details].filter(Boolean).join(" ");
}

export function JsonUploadForm() {
  const [jsonText, setJsonText] = useState(sampleJson);
  const [fileName, setFileName] = useState("sample.json");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [savedCareerPaths, setSavedCareerPaths] = useState<CareerPathDTO[]>([]);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(""); setSavedCareerPaths([]); setFileName(file.name);
    try { const text = await file.text(); JSON.parse(text); setJsonText(text); }
    catch { setError("The selected file is not valid JSON."); }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setSavedCareerPaths([]); setIsSubmitting(true);
    try {
      const parsed = JSON.parse(jsonText);
      const response = await fetch(API_ROUTES.uploadCareerPaths, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed) });
      const body = await response.json();
      if (!response.ok) throw new Error(buildErrorMessage(body, "Unable to upload JSON."));
      setSavedCareerPaths(body.data as CareerPathDTO[]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Unable to upload JSON.");
    } finally { setIsSubmitting(false); }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="glass-card rounded-[2rem] p-6">
        <h2 className="text-2xl font-black">Choose JSON</h2>
        <p className="mt-2 leading-7 text-slate-600 dark:text-slate-300">Upload one career path object or an array of career paths. Existing paths with the same name are updated.</p>
        <label className="mt-6 block"><span className="text-sm font-bold">JSON file</span><input type="file" accept="application/json,.json" onChange={handleFileChange} className="mt-2 w-full rounded-2xl border border-dashed border-slate-300 bg-white/80 p-4 text-sm font-semibold dark:border-white/10 dark:bg-white/[0.04]" /></label>
        <div className="mt-5 rounded-2xl bg-slate-100 p-4 text-sm dark:bg-white/[0.04]"><p className="font-bold">Current file</p><p className="mt-1 text-slate-600 dark:text-slate-300">{fileName}</p></div>
        {error && <p className="mt-5 rounded-xl bg-rose-100 px-4 py-3 text-sm font-semibold text-rose-700 dark:bg-rose-400/10 dark:text-rose-200">{error}</p>}
        {savedCareerPaths.length > 0 && <div className="mt-5 rounded-xl bg-emerald-100 px-4 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-200">Saved {savedCareerPaths.length} career path{savedCareerPaths.length === 1 ? "" : "s"}: {savedCareerPaths.map((path) => path.name).join(", ")}</div>}
        <button type="submit" disabled={isSubmitting} className="interactive-ring mt-6 w-full rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-slate-950">{isSubmitting ? "Uploading..." : "Validate and save"}</button>
      </div>
      <div className="glass-card rounded-[2rem] p-6">
        <label className="text-sm font-bold" htmlFor="json-editor">JSON preview / editor</label>
        <textarea id="json-editor" value={jsonText} onChange={(event) => setJsonText(event.target.value)} rows={22} spellCheck={false} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-950 p-4 font-mono text-sm leading-6 text-slate-50 outline-none focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100 dark:border-white/10 dark:focus:ring-cyan-400/10" />
      </div>
    </form>
  );
}
