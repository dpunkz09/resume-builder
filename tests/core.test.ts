import { describe, expect, it } from "vitest";
import { createPrintToken, verifyPrintToken } from "@/lib/print-token";
import { isTemplateId, isFreeTemplate, TEMPLATE_IDS, FREE_TEMPLATE_IDS } from "@/lib/template-catalog";
import { getReadiness } from "@/lib/resume-readiness";
import { SAMPLE_CONTENT, SAMPLE_THEME } from "@/lib/sample-resume";
import { ResumeDraftSchema, DraftThemeSchema, safeExternalUrl } from "@/lib/resume-draft";
const now = 1760000000000;
const secret = "x".repeat(48);

describe("print authorization", () => {
  it("signs a resume-scoped token, not a reusable static token", () => {
    const token = createPrintToken("resume-1", now, secret);
    expect(verifyPrintToken("resume-1", token, now, secret)).toBe(true);
    expect(verifyPrintToken("resume-2", token, now, secret)).toBe(false);
    expect(verifyPrintToken("resume-1", "print", now, secret)).toBe(false);
    expect(verifyPrintToken("resume-1", token, now + 300000, secret)).toBe(false);
    expect(verifyPrintToken("resume-1", token, now, "y".repeat(48))).toBe(false);
  });
});
describe("template catalog", () => {
  it("contains nine unique IDs and five Free layouts", () => {
    expect(new Set(TEMPLATE_IDS).size).toBe(9);
    expect(FREE_TEMPLATE_IDS.length).toBe(5);
    expect(isTemplateId("__proto__")).toBe(false);
    expect(isFreeTemplate("executive")).toBe(true);
    expect(isFreeTemplate("modern")).toBe(false);
  });
});
describe("checklist and draft handling", () => {
  it("completes the sample and ignores hidden experience", () => {
    expect(getReadiness(SAMPLE_CONTENT).percent).toBe(100);
    const hidden = { ...SAMPLE_CONTENT, sections: SAMPLE_CONTENT.sections.map(s => s.type === "experience" ? {...s, visible:false} : s) };
    expect(getReadiness(hidden).completed).toBe(6);
  });
  it("permits unfinished contact details without losing draft data", () => {
    const draft = { ...SAMPLE_CONTENT, basics: {...SAMPLE_CONTENT.basics, email:"alex@", links:[{label:"",url:""}]} };
    expect(ResumeDraftSchema.safeParse(draft).success).toBe(true);
    expect(DraftThemeSchema.safeParse(SAMPLE_THEME).success).toBe(true);
    expect(DraftThemeSchema.safeParse({...SAMPLE_THEME,color:"not-a-color"}).success).toBe(false);
    expect(safeExternalUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeExternalUrl("example.com")).toBe("https://example.com/");
  });
});
