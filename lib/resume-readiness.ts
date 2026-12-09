import type { ResumeContent } from "@/types";

/** A transparent content checklist, not an ATS ranking or hiring prediction. */
export function getReadiness(content: ResumeContent) {
  const sections = content.sections.filter((section) => section.visible);
  const filled = (type: string, predicate: (item: Record<string, unknown>) => boolean) =>
    sections.some((section) => section.type === type && section.items.some((item) => item && predicate(item)));
  const text = (value: unknown) => typeof value === "string" && value.trim().length > 0;
  const checks = [
    { label: "Add your full name", done: text(content.basics.fullName), target: "personal" },
    { label: "Add a valid contact email", done: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((content.basics.email || "").trim()), target: "personal" },
    { label: "Add a professional headline", done: text(content.basics.headline), target: "personal" },
    { label: "Write a professional summary", done: text(content.summary), target: "summary" },
    { label: "Add experience or a project", done: filled("experience", i => text(i.position) && text(i.company)) || filled("projects", i => text(i.name) && text(i.description)), target: "sections" },
    { label: "Add education or training", done: filled("education", i => text(i.institution) && text(i.degree)) || filled("certifications", i => text(i.name)), target: "sections" },
    { label: "List relevant skills", done: filled("skills", i => Array.isArray(i.skills) && i.skills.some(text)), target: "sections" },
  ];
  const completed = checks.filter(check => check.done).length;
  return { checks, completed, percent: Math.round(completed / checks.length * 100) };
}
