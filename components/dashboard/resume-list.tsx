"use client";

import { useMemo, useState } from "react";
import type { Resume } from "@/db/schema";
import type { ResumeContent, Theme } from "@/types";
import { createResume, deleteResume, duplicateResume, renameResume } from "@/app/actions/resume-actions";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Edit2, Copy, Trash2, Plus, FileText, Search, Grid2X2, List, ArrowRight, Loader2 } from "lucide-react";
import { TemplateThumbnail } from "@/components/preview/template-thumbnail";
import { getTemplate } from "@/lib/templates";
import { getReadiness } from "@/lib/resume-readiness";

export function ResumeList({ initialResumes, userPlan = "free" }: { initialResumes: Resume[]; userPlan?: "free" | "pro" }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("updated");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [deleting, setDeleting] = useState<Resume | null>(null);
  const atLimit = userPlan === "free" && initialResumes.length >= 1;
  const visible = useMemo(() => initialResumes.filter(r => `${r.title} ${r.content.basics.fullName} ${getTemplate(r.templateId).name}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b) => sort === "name" ? a.title.localeCompare(b.title) : sort === "created" ? +new Date(b.createdAt) - +new Date(a.createdAt) : +new Date(b.updatedAt) - +new Date(a.updatedAt)), [initialResumes, query, sort]);
  const perform = async (key: string, action: () => Promise<{ error?: string; resumeId?: string }>, open = false) => {
    setBusy(key); setError("");
    try {
      const result = await action();
      if (result.error) { setError(result.error); return false; }
      if (open && result.resumeId) router.push(`/resumes/${result.resumeId}/edit`);
      else router.refresh();
      return true;
    } catch { setError("Something went wrong. Please try again."); return false; }
    finally { setBusy(null); }
  };
  const newResume = () => void perform("create", createResume, true);
  const createButton = atLimit ? <Link href="/pricing" className="app-button"><Plus className="h-4 w-4"/> Upgrade for more resumes</Link> : <button type="button" onClick={newResume} disabled={!!busy} className="app-button app-primary">{busy === "create" ? <Loader2 className="h-4 w-4 animate-spin"/> : <Plus className="h-4 w-4"/>} New resume</button>;
  return <section className="space-y-5" aria-labelledby="resume-list-title">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 id="resume-list-title" className="text-xl font-semibold tracking-tight text-slate-900">My resumes</h2><p className="mt-1 text-sm text-slate-500">{initialResumes.length} {initialResumes.length === 1 ? "document" : "documents"} in your workspace</p></div>{createButton}</div>
    {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
    {!!initialResumes.length && <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2">
      <label className="flex min-w-[180px] flex-1 items-center gap-2 px-3"><Search className="h-4 w-4 shrink-0 text-slate-400"/><input aria-label="Search resumes" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search resumes…" className="min-w-0 w-full border-0 bg-transparent py-2 text-sm outline-none"/></label>
      <select aria-label="Sort resumes" value={sort} onChange={e => setSort(e.target.value)} className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm"><option value="updated">Last edited</option><option value="created">Newest created</option><option value="name">Name A–Z</option></select>
      <div className="flex rounded-lg bg-slate-100 p-0.5"><button type="button" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")} className={`app-icon ${view === "grid" ? "bg-white text-brand shadow-sm" : ""}`}><Grid2X2 className="h-4 w-4"/></button><button type="button" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")} className={`app-icon ${view === "list" ? "bg-white text-brand shadow-sm" : ""}`}><List className="h-4 w-4"/></button></div>
    </div>}
    {initialResumes.length === 0 ? <div className="app-card flex flex-col items-center p-10 sm:p-16 text-center"><span className="rounded-2xl bg-brand-soft p-5 text-brand"><FileText className="h-8 w-8"/></span><h3 className="mt-5 text-xl font-semibold">Your next opportunity starts here</h3><p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">Create a resume, add your experience, choose a template and export a polished PDF whenever you're ready.</p><div className="mt-6">{createButton}</div></div> : visible.length === 0 ? <div className="app-card p-10 text-center"><p className="font-semibold">No matching resumes</p><p className="mt-1 text-sm text-slate-500">Try another search term.</p><button type="button" className="mt-4 app-button" onClick={() => setQuery("")}>Clear search</button></div> :
      <div className={view === "grid" ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "space-y-3"}>
        {visible.map(resume => { const content = resume.content as ResumeContent; const progress = getReadiness(content); return <article key={resume.id} className={`app-card group overflow-hidden ${view === "list" ? "flex items-center gap-3 p-3" : "flex flex-col"}`}>
          <Link href={`/resumes/${resume.id}/edit`} aria-label={`Edit ${resume.title}`} className={`relative block overflow-hidden bg-[#e9eef6] ${view === "list" ? "w-16 shrink-0 rounded-md p-1 sm:w-24" : "rounded-t-[15px] p-5"}`}>
            <div className={`mx-auto overflow-hidden rounded-sm shadow-md ring-1 ring-slate-200 ${view === "grid" ? "max-w-[240px]" : ""}`}><TemplateThumbnail content={content} theme={resume.theme as Theme} templateId={resume.templateId}/></div>
            {view === "grid" && <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-1 text-[11px] font-semibold text-slate-600 shadow-sm">{getTemplate(resume.templateId).name}</span>}
          </Link>
          <div className={`min-w-0 flex-1 ${view === "grid" ? "p-4" : ""}`}>
            {editing === resume.id ? <form onSubmit={async e => { e.preventDefault(); if (await perform(resume.id, () => renameResume(resume.id, title))) setEditing(null); }} className="space-y-2"><input autoFocus aria-label="Resume title" className="app-field" value={title} maxLength={255} required onChange={e => setTitle(e.target.value)} onKeyDown={e => { if(e.key === "Escape") setEditing(null); }}/><div className="flex gap-2"><button disabled={!!busy} className="app-button app-primary" type="submit">Save</button><button className="app-button" type="button" onClick={() => setEditing(null)}>Cancel</button></div></form> : <><h3 className="truncate text-base font-semibold" title={resume.title}>{resume.title}</h3><p className="mt-1 text-xs text-slate-500">Edited {new Date(resume.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</p><div className="mt-3 flex items-center gap-2"><div className="h-1.5 flex-1 rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-brand" style={{width:`${progress.percent}%`}}/></div><span className="shrink-0 text-[11px] text-slate-500">{progress.completed}/{progress.checks.length} checks</span></div></>}
            <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-2"><Link href={`/resumes/${resume.id}/edit`} className="inline-flex flex-1 items-center gap-1.5 rounded-md px-1 py-2 text-sm font-semibold text-brand">Edit <ArrowRight className="h-3.5 w-3.5"/></Link><button type="button" disabled={!!busy} title="Rename" aria-label={`Rename ${resume.title}`} className="app-icon" onClick={() => { setEditing(resume.id); setTitle(resume.title); }}><Edit2 className="h-4 w-4"/></button><button type="button" disabled={!!busy || atLimit} title={atLimit ? "Upgrade to duplicate resumes" : "Duplicate"} aria-label={`Duplicate ${resume.title}`} className="app-icon" onClick={() => void perform(resume.id, () => duplicateResume(resume.id))}><Copy className="h-4 w-4"/></button><button type="button" disabled={!!busy} title="Delete" aria-label={`Delete ${resume.title}`} className="app-icon hover:bg-red-50 hover:text-red-600" onClick={() => setDeleting(resume)}><Trash2 className="h-4 w-4"/></button></div>
          </div>
        </article>; })}
        {view === "grid" && !atLimit && <button disabled={!!busy} onClick={newResume} className="min-h-56 rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 p-6 text-center hover:border-brand hover:bg-brand-soft"><span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand"><Plus className="h-5 w-5"/></span><span className="mt-3 block font-semibold text-slate-800">Create another resume</span><span className="mt-1 block text-xs text-slate-500">Tailor each application</span></button>}
      </div>}
    {deleting && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4" onClick={() => { if (!busy) setDeleting(null); }}><div role="alertdialog" aria-modal="true" aria-labelledby="delete-heading" className="app-card w-full max-w-sm p-6" onClick={e => e.stopPropagation()} onKeyDown={e => { if (e.key === "Escape" && !busy) setDeleting(null); }}><h3 id="delete-heading" className="text-lg font-semibold">Delete this resume?</h3><p className="mt-2 break-words text-sm text-slate-600">“{deleting.title}” will be permanently removed. This cannot be undone.</p><div className="mt-6 flex justify-end gap-2"><button autoFocus className="app-button" disabled={!!busy} onClick={() => setDeleting(null)}>Cancel</button><button className="app-button border-red-600 bg-red-600 text-white hover:bg-red-700" disabled={!!busy} onClick={async () => { const id = deleting.id; if (await perform(id, () => deleteResume(id))) setDeleting(null); }}>Delete resume</button></div></div></div>}
  </section>;
}
