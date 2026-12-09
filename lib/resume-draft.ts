import { z } from "zod";
import { BasicsSchema, ResumeContentSchema, SectionSchema, ThemeSchema } from "@/types";

// Drafts must be savable even when users are halfway through typing an email/URL.
// Actual link destinations are normalized/filtered by the rendering layer.
const text = z.string().max(20000);
const draftBasics = BasicsSchema.extend({
  email: text.default(""), website: text.default(""),
  photo: z.string().max(500000).optional(),
  links: z.array(z.object({ label: text, url: text, platform: text.optional() })).max(50).default([]),
});
const item = z.record(z.string(), z.union([text, z.boolean(), z.number(), z.array(text).max(500), z.null(), z.undefined()]));
export const ResumeDraftSchema = ResumeContentSchema.extend({
  basics: draftBasics,
  summary: text.default(""),
  sections: z.array(SectionSchema.extend({ items: z.array(item).max(200) })).max(50).default([]),
});
export const DraftThemeSchema = ThemeSchema.extend({ color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#0066cc") });
export function safeExternalUrl(value?: string) {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const raw = value.trim();
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : undefined;
  } catch { return undefined; }
}
