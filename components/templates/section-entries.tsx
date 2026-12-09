import type { Section } from "@/types";
import { safeExternalUrl } from "@/lib/resume-draft";

export function SectionEntries({ section }: { section: Section }) {
  return <div className="space-y-2.5 [overflow-wrap:anywhere]">{section.items.map((item, index) => {
    const dates = [item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" – ");
    let name = "", detail = "", date = "";
    switch (section.type) {
      case "experience": name = item.position; detail = [item.company,item.location].filter(Boolean).join(" · "); date = dates; break;
      case "education": name = [item.degree,item.field].filter(Boolean).join(" · "); detail = [item.institution,item.location,item.gpa && `GPA: ${item.gpa}`].filter(Boolean).join(" · "); date = dates; break;
      case "skills": name = item.category; detail = (item.skills || []).join(", "); break;
      case "projects": name = item.name; detail = item.organization; date = dates; break;
      case "certifications": name = item.name; detail = item.issuer; date = item.date; break;
      case "languages": name = item.language; detail = item.proficiency; break;
      case "references": name = item.name; detail = [item.title,item.company,item.relationship,item.email,item.phone].filter(Boolean).join(" · "); break;
      default: name = item.title; detail = item.subtitle; date = item.date;
    }
    const url = safeExternalUrl(item.url);
    return <div key={item.id || index} className="break-inside-avoid-page"><div className="flex items-baseline justify-between gap-3"><p className="font-semibold">{name}</p>{date && <p className="shrink-0 text-[0.9em] text-gray-600">{date}</p>}</div>{detail && <p>{detail}</p>}{url && <a href={url} className="break-all underline">{item.url}</a>}{item.expiryDate && <p>Expires: {item.expiryDate}</p>}{item.description && <p className="mt-1 whitespace-pre-line">{item.description}</p>}{Array.isArray(item.highlights) && item.highlights.some((h: string) => h.trim()) && <ul className="mt-1 list-disc space-y-0.5 pl-4">{item.highlights.filter((h: string) => h.trim()).map((h: string,i: number) => <li key={i}>{h}</li>)}</ul>}</div>;
  })}</div>;
}
