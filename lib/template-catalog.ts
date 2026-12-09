// Keep plan entitlements, marketing copy, and the template registry in sync.
export const FREE_TEMPLATE_IDS = ["professional", "executive", "white-clean", "classic", "ats"] as const;
export const TEMPLATE_IDS = [...FREE_TEMPLATE_IDS, "corporate", "classic-bands", "modern", "minimal"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];
export function isTemplateId(value: string): value is TemplateId {
  return (TEMPLATE_IDS as readonly string[]).includes(value);
}
export function isFreeTemplate(value: string) {
  return (FREE_TEMPLATE_IDS as readonly string[]).includes(value);
}
