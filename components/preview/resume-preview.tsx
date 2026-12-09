"use client";

import { createElement, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ResumeContent, Theme } from "@/types";
import { getTemplateComponent } from "@/lib/templates";
import { PAGE_SIZES, MARGINS, PX_PER_IN, PX_PER_MM } from "@/lib/page-sizes";
import type { PageSizeKey, MarginKey } from "@/lib/page-sizes";

export type ResumePreviewProps = {
  content: ResumeContent;
  theme: Theme;
  templateId?: string;
  isPrint?: boolean;
  previewScale?: number;
};

// Re-export for backward compatibility
export { PAGE_SIZES, MARGINS, PX_PER_IN, PX_PER_MM };
export type { PageSizeKey, MarginKey };

// Safe isomorphic layout effect to avoid SSR warnings
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type Band = { top: number; bottom: number };
type PageSlice = { start: number; end: number };

/**
 * Collect the vertical extent of every individual line of text (and every
 * image/svg) inside `root`, relative to the top of `root`. A page break must
 * never fall inside one of these bands, otherwise a line gets sliced in half.
 */
function collectBands(root: HTMLElement) {
  const bounds = root.getBoundingClientRect();
  // DOMRects include editor zoom. Page slices and scrollHeight use layout pixels.
  const width = parseFloat(getComputedStyle(root).width);
  const scale = bounds.width / width || 1;
  const bands: Band[] = [];
  const range = document.createRange();
  const localY = (y: number) => (y - bounds.top) / scale;

  const push = (r: DOMRect) => {
    if (r.height <= 0) return;
    bands.push({ top: localY(r.top), bottom: localY(r.bottom) });
  };

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    if (!node.textContent?.trim()) continue;
    range.selectNodeContents(node);
    // One rect per rendered line of text
    Array.from(range.getClientRects()).forEach(push);
  }

  root.querySelectorAll("img, svg, canvas, hr").forEach((el) => {
    push(el.getBoundingClientRect());
  });

  // CSS fragmentation rules do not run inside our translated page slices.
  // Protect each marked heading (including its background) through the first
  // visible content line in its following sibling, even inside a list or grid.
  const headings: Band[] = [];
  root.querySelectorAll(".break-after-avoid").forEach((heading) => {
    const next = heading.nextElementSibling;
    if (!next) return;
    const rect = heading.getBoundingClientRect();
    const walker = document.createTreeWalker(next, NodeFilter.SHOW_TEXT);
    let text: Node | null;
    while ((text = walker.nextNode())) {
      if (!text.textContent?.trim()) continue;
      range.selectNodeContents(text);
      const firstLine = range.getClientRects()[0];
      if (!firstLine?.height) continue;
      headings.push({ top: localY(rect.top), bottom: localY(Math.max(rect.bottom, firstLine.bottom)) });
      break;
    }
  });
  return { bands, headings };
}

// Walk upward through overlapping ranges, including text in adjacent columns.
function safeCut(bands: Band[], limit: number) {
  let cut = limit;
  for (const { top, bottom } of bands) {
    if (top < cut && cut < bottom) cut = top;
  }
  return cut;
}

function computePages(root: HTMLElement, pageHeight: number, total: number): PageSlice[] {
  if (total <= pageHeight) return [{ start: 0, end: Math.max(total, 1) }];
  const { bands, headings } = collectBands(root);
  const descending = (a: Band, b: Band) => b.top - a.top;
  bands.sort(descending);
  // Leave room for fractional-pixel rounding during screen and PDF painting.
  const protectedBands = [...bands, ...headings]
    .map(({ top, bottom }) => ({ top: top - 0.5, bottom: bottom + 0.5 }))
    .sort(descending);
  const pages: PageSlice[] = [];
  let start = 0;

  while (total - start > pageHeight) {
    const limit = start + pageHeight;
    let cut = safeCut(protectedBands, limit);
    // A group taller than a sheet can split between lines. A single oversized
    // image or uninterrupted band must still advance by one printable page.
    if (cut <= start) cut = safeCut(bands, limit);
    if (cut <= start) cut = limit;

    pages.push({ start, end: cut });
    start = cut;
  }

  pages.push({ start, end: Math.max(total, start + 1) });
  return pages;
}

export function ResumePreview({
  content,
  theme,
  templateId = "classic",
  isPrint = false,
  previewScale,
}: ResumePreviewProps) {
  const renderedTemplate = useMemo(
    () => createElement(getTemplateComponent(templateId), { content, theme }),
    [templateId, content, theme]
  );

  const size = PAGE_SIZES[(theme?.pageSize as keyof typeof PAGE_SIZES) || "a4"] ?? PAGE_SIZES.a4;
  const margin = MARGINS[(theme?.margins as keyof typeof MARGINS) || "normal"] ?? MARGINS.normal;

  // Printable area inside the margins
  const contentWidth = size.width - margin * 2;
  const contentHeight = size.height - margin * 2;

  // Render the resume once (hidden) to measure it, then slice it into pages
  // at line boundaries.
  const measureRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<PageSlice[]>([{ start: 0, end: contentHeight }]);
  const [isReady, setIsReady] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    let active = true;

    const update = () => {
      if (!active) return;
      const next = computePages(el, contentHeight, el.scrollHeight);
      setPages((prev) =>
        prev.length === next.length &&
        prev.every((p, i) => p.start === next[i].start && p.end === next[i].end)
          ? prev
          : next
      );
      setIsReady(true);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);

    // Web fonts can change line heights after first paint
    if (document.fonts?.status === "loading") {
      void document.fonts.ready.then(update);
    }

    return () => {
      active = false;
      observer.disconnect();
    };
  }, [content, theme, templateId, contentWidth, contentHeight, isPrint]);

  const pageCount = pages.length;

  if (isPrint) {
    return (
      <div
        className="flex flex-col items-center bg-white p-0 m-0"
        data-ready={isReady ? "true" : undefined}
      >
        {/* Hidden measuring copy (same width as the printable area) */}
        <div
          ref={measureRef}
          aria-hidden
          style={{
            position: "absolute",
            visibility: "hidden",
            pointerEvents: "none",
            left: -99999,
            top: 0,
            width: contentWidth,
          }}
        >
          {renderedTemplate}
        </div>

        <div className="flex flex-col gap-0 relative">
          {pages.map((page, i) => (
            <div
              key={i}
              className="page-sheet relative bg-white"
              style={{
                width: size.width,
                height: size.height,
                overflow: "hidden",
                pageBreakAfter: i === pages.length - 1 ? "avoid" : "always",
                breakAfter: i === pages.length - 1 ? "avoid" : "page",
              }}
            >
              {/* Printable area: identical margins on every page */}
              <div
                style={{
                  position: "absolute",
                  top: margin,
                  left: margin,
                  width: contentWidth,
                  height: Math.min(contentHeight, page.end - page.start),
                  overflow: "hidden",
                }}
              >
                {/* Slide the full resume up to this page's start */}
                <div
                  style={{
                    width: contentWidth,
                    transform: `translateY(-${page.start}px)`,
                  }}
                >
                  {renderedTemplate}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={previewScale ? "resume-preview flex w-max min-w-full flex-col items-center p-3" : "resume-preview flex flex-col items-center bg-gray-100 p-8 min-h-screen"}
      data-ready={isReady ? "true" : undefined}
    >
      {/* Page size indicator */}
      <div className="sticky top-4 z-10 text-sm text-gray-600 font-medium bg-white/95 px-3 py-1.5 rounded-full border border-slate-200 mb-5">
        {size.label} • {pageCount} {pageCount === 1 ? "page" : "pages"}
      </div>

      {/* Hidden measuring copy (same width as the printable area) */}
      <div
        ref={measureRef}
        aria-hidden
        style={{
          position: "absolute",
          visibility: "hidden",
          pointerEvents: "none",
          left: -99999,
          top: 0,
          width: contentWidth,
        }}
      >
        {renderedTemplate}
      </div>

      <div className="flex flex-col gap-8 relative">
        {pages.map((page, i) => (
          <div key={i} className="relative" style={previewScale ? { width: size.width * previewScale, height: size.height * previewScale, overflow: "hidden" } : undefined}>
            {!previewScale && <div className="absolute -left-16 top-0 text-sm text-gray-400 font-medium">
              Page {i + 1}
              <div className="w-12 h-px bg-gray-300 mt-2" />
            </div>}

            {/* The sheet of paper */}
            <div
              className="bg-white shadow-lg ring-1 ring-slate-200 relative"
              style={{ width: size.width, height: size.height, overflow: "hidden", transformOrigin: "top left", transform: previewScale ? `scale(${previewScale})` : undefined }}
            >
              {/* Printable area: identical margins on every page. Its height
                  is trimmed to the page's actual cut so no half-line peeks
                  through at the bottom. */}
              <div
                style={{
                  position: "absolute",
                  top: margin,
                  left: margin,
                  width: contentWidth,
                  height: Math.min(contentHeight, page.end - page.start),
                  overflow: "hidden",
                }}
              >
                {/* Slide the full resume up to this page's start */}
                <div
                  style={{
                    width: contentWidth,
                    transform: `translateY(-${page.start}px)`,
                  }}
                >
                  {renderedTemplate}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
