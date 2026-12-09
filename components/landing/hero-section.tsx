"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, Sparkles, ShieldCheck, Download, LayoutTemplate } from "lucide-react";
import { TemplateThumbnail } from "@/components/preview/template-thumbnail";
import { getTemplate } from "@/lib/templates";
import { SAMPLE_CONTENT } from "@/lib/sample-resume";

const layouts = ["professional", "classic", "white-clean", "ats"] as const;
export function HeroSection() {
  const [layout, setLayout] = useState<string>("professional");
  const [improved, setImproved] = useState(false);
  const content = { ...SAMPLE_CONTENT, sections: SAMPLE_CONTENT.sections.map(section => section.type === "experience" ? { ...section, items: section.items.map((item,i) => i === 0 ? { ...item, highlights: [improved ? "Redesigned ticket triage to help the team respond to customer requests faster." : "Managed customer support tickets.", ...item.highlights.slice(1)] } : item) } : section) };
  return <section className="relative overflow-hidden bg-[#f6f8fd]">
    <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-20 h-[460px] w-[460px] rounded-full bg-indigo-100/70 blur-3xl"/>
    <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[.93fr_1.07fr] lg:gap-12 lg:py-28">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand"><Sparkles className="h-3.5 w-3.5"/> Your career, clearly presented</span>
        <h1 className="mt-6 max-w-2xl text-balance text-[3.2rem] font-semibold leading-[1.03] tracking-[-.055em] text-slate-900 sm:text-6xl lg:text-[4.3rem]">A better resume.<br/><span className="text-brand">A stronger first impression.</span></h1>
        <p className="mt-6 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">Build your professional resume with a guided editor, nine thoughtfully designed layouts and AI writing assistance. See changes as you make them, then download a polished PDF.</p>
        <div className="mt-8 flex flex-wrap items-center gap-3"><Link href="/signup" className="app-button app-primary !px-6 !py-3.5 !text-base">Create my resume <ArrowRight className="h-4 w-4"/></Link><a href="#templates" className="app-button !px-5 !py-3.5 !text-base">Explore templates</a></div>
        <p className="mt-4 flex items-center gap-2 text-sm text-slate-500"><CheckCircle2 className="h-4 w-4 text-emerald-600"/> Free to start. No credit card required.</p>
        <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-200 pt-6 text-xs font-medium text-slate-600"><span className="flex items-center gap-2"><LayoutTemplate className="h-4 w-4 text-brand"/> 9 layouts</span><span className="flex items-center gap-2"><Download className="h-4 w-4 text-brand"/> PDF export</span><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand"/> Private workspace</span></div>
      </div>
      <div className="relative rounded-[22px] border border-slate-200 bg-white shadow-[0_24px_80px_-36px_#253b6d66]">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3.5"><div className="flex items-center gap-2 text-sm font-semibold text-slate-700"><span className="rounded-lg bg-brand-soft p-2 text-brand"><FileText className="h-4 w-4"/></span> Resume editor</div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">Interactive sample</span></div>
        <div className="grid sm:grid-cols-[.85fr_1.15fr]">
          <div className="space-y-4 p-4 sm:border-r sm:border-slate-200 sm:p-5"><p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Try the editor</p><div className="rounded-xl border border-slate-200 p-3"><p className="text-xs font-semibold text-slate-700">Choose a template</p><div className="mt-2 grid grid-cols-2 gap-2">{layouts.map(id => <button key={id} aria-pressed={layout === id} onClick={() => setLayout(id)} className={`rounded-lg border px-1.5 py-2 text-[11px] font-medium ${layout === id ? "border-brand bg-brand-soft text-brand" : "border-slate-200 text-slate-600 hover:border-slate-400"}`}>{getTemplate(id).name}</button>)}</div></div><div className="rounded-xl border border-slate-200 p-3"><p className="text-xs font-semibold text-slate-700">Experience bullet</p><p className="mt-2 min-h-[80px] rounded-lg bg-slate-50 p-2.5 text-xs leading-relaxed text-slate-700">{improved ? "Redesigned ticket triage to help the team respond to customer requests faster." : "Managed customer support tickets."}</p><button onClick={() => setImproved(v => !v)} className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-brand-soft px-2 py-2.5 text-xs font-semibold text-brand"><Sparkles className="h-3.5 w-3.5"/>{improved ? "Reset example" : "Show sample rewrite"}</button><p className="mt-2 text-[10px] leading-relaxed text-slate-500">Example only. Live AI tools are available in Pro.</p></div></div>
          <div className="workspace-canvas flex min-w-0 flex-col items-center p-5 sm:p-4 lg:p-5"><p className="mb-3 flex items-center gap-1.5 text-xs font-medium text-slate-600"><span className="h-2 w-2 rounded-full bg-emerald-500"/> Live preview · A4</p><div className="w-full max-w-[360px] overflow-hidden rounded-sm shadow-lg ring-1 ring-slate-200"><TemplateThumbnail templateId={layout} content={content}/></div></div>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-b-[22px] border-t border-slate-200 px-4 py-3 text-xs text-slate-500"><span>Sample resume · No personal data required</span><Link href="/signup" className="font-semibold text-brand hover:underline">Build your own <span aria-hidden>↗</span></Link></div>
      </div>
    </div>
  </section>;
}
