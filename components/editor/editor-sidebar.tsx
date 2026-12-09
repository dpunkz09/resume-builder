"use client";

import type { ResumeContent, Theme } from "@/types";
import { BasicsEditor } from "./sections/basics-editor";
import { SummaryEditor } from "./sections/summary-editor";
import { SectionsManager } from "./sections/sections-manager";
import { ThemeCustomizer } from "./theme-customizer";
import { TemplateSelector } from "./template-selector";
import { AIResumeAnalyzer } from "@/components/ai/ai-resume-analyzer";
import { Palette, FileText, User, Briefcase, CheckCircle2, Circle, ChevronDown, ListChecks } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { getReadiness } from "@/lib/resume-readiness";

type Props = { content: ResumeContent; theme: Theme; templateId: string; resumeId: string; userId: string; userPlan: "free" | "pro"; onUpdateContent: (updates: Partial<ResumeContent>) => void; onUpdateTheme: (updates: Partial<Theme>) => void; onUpdateTemplate: (id: string) => void; };
export function EditorSidebar({ content, theme, templateId, resumeId, userId, userPlan, onUpdateContent, onUpdateTheme, onUpdateTemplate }: Props) {
  const [tab, setTab] = useState<"content" | "design" | "review">("content");
  const [open, setOpen] = useState({ personal: true, summary: false });
  const readiness = getReadiness(content);
  const jump = (target: string) => {
    if (target === "personal" || target === "summary") setOpen(prev => ({ ...prev, [target]: true }));
    document.getElementById(`editor-${target}`)?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  return <div className="flex h-full min-h-0 flex-col">
    <div className="shrink-0 border-b border-slate-200 bg-white p-4">
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1" aria-label="Editing tools">
        {([{ id: "content", label: "Content", Icon: FileText }, { id: "design", label: "Design", Icon: Palette }, { id: "review", label: "Review", Icon: ListChecks }] as const).map(({ id, label, Icon }) => <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)} className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold ${tab === id ? "bg-white text-brand shadow-sm" : "text-slate-600 hover:text-slate-900"}`}><Icon className="h-4 w-4"/> {label}</button>)}
      </div>
      <div className="mt-4 flex items-center justify-between text-xs font-semibold text-slate-600"><span>Content checklist</span><span className="tabular-nums text-brand">{readiness.completed}/{readiness.checks.length}</span></div>
      <div role="progressbar" aria-label="Content checklist completion" aria-valuenow={readiness.percent} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${readiness.percent}%` }}/></div>
    </div>
    {/* Keep content mounted while changing tabs so unsaved field/UI state isn't lost. */}
    <div className="editor-fields min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#f6f8fc] p-3 sm:p-5">
      <div hidden={tab !== "content"} className="space-y-4">
        <div><h2 className="text-lg font-semibold tracking-tight text-slate-900">Make it yours</h2><p className="mt-1 text-sm leading-relaxed text-slate-500">Start with your contact details, then add relevant experience and skills.</p></div>
        <div className="flex flex-wrap gap-1.5">{[["personal","Personal"],["summary","Summary"],["sections","Sections"]].map(([id,label]) => <button key={id} type="button" onClick={() => jump(id)} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-brand hover:text-brand">{label}</button>)}</div>
        <section id="editor-personal" className="app-card scroll-mt-3">
          <button type="button" aria-expanded={open.personal} onClick={() => setOpen(v => ({ ...v, personal: !v.personal }))} className="flex w-full items-center gap-3 p-4 text-left"><span className="rounded-lg bg-brand-soft p-2 text-brand"><User className="h-4 w-4"/></span><span className="flex-1 font-semibold text-slate-900">Personal information</span><ChevronDown className={`h-4 w-4 text-slate-500 ${open.personal ? "rotate-180" : ""}`}/></button>
          <div hidden={!open.personal} className="border-t border-slate-100 p-4"><BasicsEditor basics={content.basics} onChange={basics => onUpdateContent({ basics })} userId={userId} resumeId={resumeId}/></div>
        </section>
        <section id="editor-summary" className="app-card scroll-mt-3">
          <button type="button" aria-expanded={open.summary} onClick={() => setOpen(v => ({ ...v, summary: !v.summary }))} className="flex w-full items-center gap-3 p-4 text-left"><span className="rounded-lg bg-brand-soft p-2 text-brand"><Briefcase className="h-4 w-4"/></span><span className="flex-1 font-semibold text-slate-900">Professional summary</span><ChevronDown className={`h-4 w-4 text-slate-500 ${open.summary ? "rotate-180" : ""}`}/></button>
          <div hidden={!open.summary} className="border-t border-slate-100 p-4"><SummaryEditor summary={content.summary} onChange={summary => onUpdateContent({ summary })} resumeContent={content}/></div>
        </section>
        <section id="editor-sections" className="scroll-mt-3"><h3 className="mb-3 px-1 text-sm font-semibold text-slate-700">Resume sections</h3><SectionsManager sections={content.sections} onChange={sections => onUpdateContent({ sections })}/></section>
      </div>
      <div hidden={tab !== "design"} className="space-y-4"><div><h2 className="text-lg font-semibold text-slate-900">Design your resume</h2><p className="mt-1 text-sm text-slate-500">Switch layouts without losing your content.</p></div><TemplateSelector templateId={templateId} userPlan={userPlan} onSelect={onUpdateTemplate}/><ThemeCustomizer theme={theme} onUpdate={onUpdateTheme}/></div>
      {tab === "review" && <div className="space-y-4"><div><h2 className="text-lg font-semibold text-slate-900">Review before applying</h2><p className="mt-1 text-sm text-slate-500">A practical content checklist, not an ATS or hiring score.</p></div><div className="app-card p-4"><p className="text-3xl font-semibold text-brand">{readiness.percent}%</p><p className="text-sm text-slate-500">Checklist completed</p><div className="mt-4 divide-y divide-slate-100">{readiness.checks.map(check => <button key={check.label} type="button" onClick={() => { setTab("content"); if (check.target === "personal" || check.target === "summary") setOpen(v => ({ ...v, [check.target]: true })); requestAnimationFrame(() => jump(check.target)); }} className="flex w-full items-center gap-2 py-3 text-left text-sm text-slate-700">{check.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600"/> : <Circle className="h-4 w-4 shrink-0 text-slate-400"/>}{check.label}</button>)}</div></div><div className="app-card space-y-3 p-4"><h3 className="font-semibold">AI resume analysis</h3><p className="text-sm leading-relaxed text-slate-500">Review clarity, formatting, and improvements. Verify suggestions against your actual experience.</p>{userPlan === "pro" ? <AIResumeAnalyzer content={content}/> : <Link href="/pricing" className="app-button">Explore Pro AI tools</Link>}</div></div>}
    </div>
  </div>;
}
