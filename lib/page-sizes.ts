/**
 * Page size constants for PDF generation
 * Shared between client and server code
 */

// CSS reference pixels: 96px = 1in, so 1mm = 96 / 25.4px
export const PX_PER_IN = 96;
export const PX_PER_MM = 96 / 25.4;

export const PAGE_SIZES = {
  a4: {
    width: 210 * PX_PER_MM,
    height: 297 * PX_PER_MM,
    widthStr: "210mm",
    heightStr: "297mm",
    format: "A4" as const,
    label: "A4 (210mm × 297mm)",
  },
  letter: {
    width: 8.5 * PX_PER_IN,
    height: 11 * PX_PER_IN,
    widthStr: "8.5in",
    heightStr: "11in",
    format: "Letter" as const,
    label: 'US Letter (8.5" × 11")',
  },
  folio: {
    width: 8.5 * PX_PER_IN,
    height: 13 * PX_PER_IN,
    widthStr: "8.5in",
    heightStr: "13in",
    format: undefined,
    label: 'Folio (8.5" × 13")',
  },
} as const;

export type PageSizeKey = keyof typeof PAGE_SIZES;

export const MARGINS = {
  narrow: 0.5 * PX_PER_IN,
  normal: 0.75 * PX_PER_IN,
  wide: 1.25 * PX_PER_IN,
} as const;

export type MarginKey = keyof typeof MARGINS;
