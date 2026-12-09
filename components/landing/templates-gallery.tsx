"use client";
import { useState } from "react";
import Link from "next/link";
import { templates } from "@/lib/templates";
import { isFreeTemplate } from "@/lib/template-catalog";
import { TemplateThumbnail } from "@/components/preview/template-thumbnail";
import { ArrowRight } from "lucide-react";

export function TemplatesGallery() {
  const [filter, setFilter] = useState<"all" | "free" | "pro">("all");
  const visible = Object.values(templates).filter(t => filter === "all" || (filter === "free" ? isFreeTemplate(t.id) : !isFreeTemplate(t.id)));
  return <section id="templates" className="border-t border-slate-200 bg-[#f6f8fc] py-16 sm:py-24"><div className="mx-auto max-w-7xl px-5 sm:px-8">
    <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-brand">Template library</p><h2 className="mt-3 max-w-2xl text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Find the layout that feels like you.</h2><p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">Nine real resume designs, from simple single-column formats to expressive modern layouts. Switch at any time without rewriting your resume.</p></div><div className="flex rounded-xl border border-slate-200 bg-white p-1">{(["all","free","pro"] as const).map(value => <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)} className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${filter === value ? "bg-brand text-white" : "text-slate-500 hover:text-slate-800"}`}>{value}</button>)}</div></div>
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{visible.map(template => <article key={template.id} className="app-card overflow-hidden"><div className="relative bg-[#e9eef6] p-6"><div className="mx-auto max-w-[230px] overflow-hidden rounded-sm shadow-md ring-1 ring-slate-200"><TemplateThumbnail templateId={template.id}/></div><span className={`absolute right-3 top-3 rounded-md px-2 py-1 text-xs font-semibold ${isFreeTemplate(template.id) ? "bg-white text-slate-700" : "bg-brand text-white"}`}>{isFreeTemplate(template.id) ? "Free" : "Pro"}</span></div><div className="p-4"><h3 className="font-semibold text-slate-900">{template.name}</h3><p className="mt-1 min-h-10 text-sm leading-relaxed text-slate-500">{template.description}</p><Link href="/signup" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">Get started <ArrowRight className="h-3.5 w-3.5"/></Link></div></article>)}</div>
  </div></section>;
}
