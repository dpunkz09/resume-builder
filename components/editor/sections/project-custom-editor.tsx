"use client";
import type { CustomItem, ProjectItem } from "@/types";
import { Plus, Trash2 } from "lucide-react";

export function ProjectsEditor({ items, onChange }: { items: ProjectItem[]; onChange: (items: ProjectItem[]) => void }) {
  const update = (id: string, patch: Partial<ProjectItem>) => onChange(items.map(item => item.id === id ? { ...item, ...patch } : item));
  return <div className="space-y-3">
    {items.map((item, index) => <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-3">
      <div className="flex items-center justify-between"><h4 className="text-sm font-semibold">Project {index + 1}</h4><button type="button" aria-label={`Remove project ${index + 1}`} className="app-icon hover:text-red-600" onClick={() => onChange(items.filter(i => i.id !== item.id))}><Trash2 className="h-4 w-4"/></button></div>
      <label className="block text-xs font-semibold">Project name<input className="app-field mt-1" value={item.name} onChange={e => update(item.id, { name: e.target.value })} placeholder="Portfolio website"/></label>
      <label className="block text-xs font-semibold">Project URL (optional)<input className="app-field mt-1" value={item.url || ""} onChange={e => update(item.id, { url: e.target.value })} placeholder="https://example.com" inputMode="url"/></label>
      <div className="grid grid-cols-2 gap-2"><label className="block text-xs font-semibold">Start date<input type="month" className="app-field mt-1" value={item.startDate || ""} onChange={e => update(item.id, { startDate: e.target.value })}/></label><label className="block text-xs font-semibold">End date<input type="month" className="app-field mt-1" value={item.endDate || ""} onChange={e => update(item.id, { endDate: e.target.value })}/></label></div>
      <label className="block text-xs font-semibold">Description<textarea rows={3} className="app-field mt-1" value={item.description} onChange={e => update(item.id, { description: e.target.value })} placeholder="What you built, your contribution, and the result."/></label>
      <div className="space-y-2"><p className="text-xs font-semibold">Highlights</p>{(item.highlights || []).map((highlight, i) => <div className="flex items-center gap-2" key={i}><input aria-label={`Project highlight ${i + 1}`} className="app-field" value={highlight} onChange={e => update(item.id, { highlights: item.highlights.map((h,j) => i === j ? e.target.value : h) })}/><button type="button" className="app-icon" aria-label={`Remove highlight ${i + 1}`} onClick={() => update(item.id, { highlights: item.highlights.filter((_,j) => i !== j) })}><Trash2 className="h-4 w-4"/></button></div>)}<button className="text-xs font-semibold text-brand" type="button" onClick={() => update(item.id, { highlights: [...(item.highlights || []), ""] })}>+ Add highlight</button></div>
    </div>)}
    <button type="button" className="app-button w-full" onClick={() => onChange([...items, { id: crypto.randomUUID(), name: "", description: "", highlights: [] }])}><Plus className="h-4 w-4"/> Add project</button>
  </div>;
}

export function CustomItemsEditor({ items, onChange }: { items: CustomItem[]; onChange: (items: CustomItem[]) => void }) {
  const update = (id: string, patch: Partial<CustomItem>) => onChange(items.map(item => item.id === id ? { ...item, ...patch } : item));
  return <div className="space-y-3">{items.map((item,index) => <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-3"><div className="flex items-center justify-between"><h4 className="text-sm font-semibold">Entry {index + 1}</h4><button className="app-icon hover:text-red-600" aria-label={`Remove entry ${index+1}`} onClick={() => onChange(items.filter(i => i.id !== item.id))}><Trash2 className="h-4 w-4"/></button></div>{([['title','Title'],['subtitle','Subtitle / organization'],['date','Date']] as const).map(([key,label]) => <label key={key} className="block text-xs font-semibold">{label}<input className="app-field mt-1" value={item[key] || ""} onChange={e => update(item.id, { [key]: e.target.value })}/></label>)}<label className="block text-xs font-semibold">Description<textarea className="app-field mt-1" rows={3} value={item.description || ""} onChange={e => update(item.id, { description: e.target.value })}/></label></div>)}<button type="button" className="app-button w-full" onClick={() => onChange([...items, { id: crypto.randomUUID(), title: "" }])}><Plus className="h-4 w-4"/> Add entry</button></div>;
}
