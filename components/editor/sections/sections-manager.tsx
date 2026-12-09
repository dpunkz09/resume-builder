"use client";
import type { Section } from "@/types";
import { ExperienceEditor } from "./experience-editor";
import { EducationEditor } from "./education-editor";
import { SkillsEditor } from "./skills-editor";
import { CertificationsEditor } from "./certifications-editor";
import { LanguagesEditor } from "./languages-editor";
import { ReferencesEditor } from "./references-editor";
import { ProjectsEditor, CustomItemsEditor } from "./project-custom-editor";
import { useState } from "react";
import { ChevronDown, ChevronUp, Eye, EyeOff, GripVertical, Plus, Trash2 } from "lucide-react";

const labels: Record<Section["type"], string> = { experience: "Work experience", education: "Education", skills: "Skills", projects: "Projects", certifications: "Certifications", languages: "Languages", references: "References", custom: "Custom section" };
export function SectionsManager({ sections, onChange }: { sections: Section[]; onChange: (sections: Section[]) => void }) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(sections.filter(s => s.items.length === 0).map(s => s.id)));
  const [type, setType] = useState<Section["type"]>("experience");
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const update = (id: string, patch: Partial<Section>) => onChange(sections.map(s => s.id === id ? { ...s, ...patch } : s));
  const move = (from: number, to: number) => { if (from < 0 || to < 0 || to >= sections.length || from === to) return; const next = [...sections]; const [item] = next.splice(from, 1); next.splice(to, 0, item); onChange(next); };
  const toggle = (id: string) => setExpanded(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const add = () => { const id = crypto.randomUUID(); onChange([...sections, { id, type, title: labels[type], visible: true, items: [] }]); setExpanded(prev => new Set([...prev, id])); };
  return <div className="space-y-3">
    {sections.map((section,index) => {
      const isOpen = expanded.has(section.id);
      const changeItems = (items: Section["items"]) => update(section.id, { items });
      return <div key={section.id} className={`app-card ${overId === section.id && dragId !== section.id ? "ring-2 ring-brand" : ""}`} onDragOver={e => { if (dragId) { e.preventDefault(); setOverId(section.id); } }} onDrop={e => { if (!dragId) return; e.preventDefault(); move(sections.findIndex(s => s.id === dragId), index); setDragId(null); setOverId(null); }}>
        <div className="flex min-w-0 items-center gap-1 px-2 py-2">
          <span draggable onDragStart={e => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", section.id); setDragId(section.id); }} onDragEnd={() => { setDragId(null); setOverId(null); }} className="hidden shrink-0 cursor-grab text-slate-400 sm:block" title="Drag to reorder (or use the arrow buttons)"><GripVertical className="h-4 w-4"/></span>
          <button type="button" aria-expanded={isOpen} onClick={() => toggle(section.id)} className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg p-2 text-left"><ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 ${isOpen ? "rotate-180" : ""}`}/><span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-800">{section.title || labels[section.type]}</span><span className="block text-[11px] text-slate-500">{section.items.length} {section.items.length === 1 ? "entry" : "entries"}{section.visible ? "" : " · Hidden"}</span></span></button>
          <button type="button" aria-label={section.visible ? "Hide section" : "Show section"} aria-pressed={section.visible} title={section.visible ? "Hide section" : "Show section"} className="app-icon" onClick={() => update(section.id, { visible: !section.visible })}>{section.visible ? <Eye className="h-4 w-4"/> : <EyeOff className="h-4 w-4"/>}</button>
          <button type="button" className="app-icon" aria-label="Move section up" title="Move up" disabled={index === 0} onClick={() => move(index,index-1)}><ChevronUp className="h-4 w-4"/></button>
          <button type="button" className="app-icon" aria-label="Move section down" title="Move down" disabled={index === sections.length-1} onClick={() => move(index,index+1)}><ChevronDown className="h-4 w-4"/></button>
          <button type="button" className="app-icon hover:bg-red-50 hover:text-red-600" aria-label="Remove section" title="Remove section" onClick={() => { if (!section.items.length || confirm(`Remove ${section.title} and its entries?`)) onChange(sections.filter(s => s.id !== section.id)); }}><Trash2 className="h-4 w-4"/></button>
        </div>
        <div hidden={!isOpen} className="border-t border-slate-100 p-3 sm:p-4 space-y-4">
          <label className="block text-xs font-semibold text-slate-600">Section title<input className="app-field mt-1" value={section.title} onChange={e => update(section.id, { title: e.target.value })}/></label>
          {section.type === "experience" && <ExperienceEditor items={section.items} onChange={changeItems}/>}
          {section.type === "education" && <EducationEditor items={section.items} onChange={changeItems}/>}
          {section.type === "skills" && <SkillsEditor items={section.items} onChange={changeItems}/>}
          {section.type === "certifications" && <CertificationsEditor items={section.items} onChange={changeItems}/>}
          {section.type === "languages" && <LanguagesEditor items={section.items} onChange={changeItems}/>}
          {section.type === "references" && <ReferencesEditor items={section.items} onChange={changeItems}/>}
          {section.type === "projects" && <ProjectsEditor items={section.items} onChange={changeItems}/>}
          {section.type === "custom" && <CustomItemsEditor items={section.items} onChange={changeItems}/>}
        </div>
      </div>;
    })}
    <div className="app-card p-4"><h3 className="text-sm font-semibold">Add a section</h3><p className="mt-1 text-xs text-slate-500">Choose the sections that best support this application.</p><div className="mt-3 flex gap-2"><select aria-label="Section type" className="app-field flex-1" value={type} onChange={e => setType(e.target.value as Section["type"])}>{Object.entries(labels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select><button type="button" className="app-button app-primary shrink-0" onClick={add}><Plus className="h-4 w-4"/> Add</button></div></div>
  </div>;
}
