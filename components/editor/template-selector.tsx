"use client";
import { templates } from "@/lib/templates";
import { isFreeTemplate } from "@/lib/template-catalog";
import { TemplateThumbnail } from "@/components/preview/template-thumbnail";
import { Check, Lock } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

export function TemplateSelector({ templateId, userPlan, onSelect }: { templateId: string; userPlan: "free" | "pro"; onSelect: (id: string) => void }) {
  const [filter, setFilter] = useState<"all" | "free" | "pro">("all");
  const visible = Object.values(templates).filter(t => filter === "all" || (filter === "free" ? isFreeTemplate(t.id) : !isFreeTemplate(t.id)));
  return <div className="app-card p-4">
    <div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-slate-900">Templates</h3><span className="text-xs text-slate-500">{Object.keys(templates).length} layouts</span></div>
    <div className="mt-3 flex gap-1 rounded-lg bg-slate-100 p-1">{(["all","free","pro"] as const).map(value => <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)} className={`flex-1 rounded-md py-2 text-xs font-semibold capitalize ${filter === value ? "bg-white text-brand shadow-sm" : "text-slate-500"}`}>{value}</button>)}</div>
    <div className="mt-4 grid grid-cols-2 gap-3">{visible.map(t => {
      const selected = templateId === t.id;
      const locked = userPlan === "free" && !isFreeTemplate(t.id) && !selected;
      return <button key={t.id} type="button" aria-pressed={selected} disabled={locked} onClick={() => onSelect(t.id)} title={locked ? `${t.name} requires Pro` : t.description} className={`relative min-w-0 overflow-hidden rounded-xl border-2 text-left transition-colors ${selected ? "border-brand bg-brand-soft" : "border-slate-200 bg-white hover:border-slate-400"} ${locked ? "opacity-70" : ""}`}>
        <div className="relative bg-slate-100 p-2"><TemplateThumbnail templateId={t.id}/><span className={`absolute right-2 top-2 flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-bold ${selected ? "bg-brand text-white" : "bg-white text-slate-700 shadow-sm"}`}>{selected ? <Check className="h-3 w-3"/> : locked ? <Lock className="h-3 w-3"/> : null}{selected ? "Selected" : isFreeTemplate(t.id) ? "Free" : "Pro"}</span></div>
        <div className="p-2.5"><p className="text-xs font-semibold text-slate-900">{t.name}</p><p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">{t.description}</p></div>
      </button>;
    })}</div>
    {userPlan === "free" && <Link href="/pricing" className="mt-4 block rounded-lg border border-brand/20 bg-brand-soft p-3 text-center text-xs font-semibold text-brand hover:underline">Explore all nine templates with Pro</Link>}
  </div>;
}
