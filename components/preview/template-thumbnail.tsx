"use client";

import { useEffect, useRef, useState } from "react";
import { getTemplateComponent } from "@/lib/templates";
import { SAMPLE_CONTENT, SAMPLE_THEME } from "@/lib/sample-resume";
import { PAGE_SIZES, MARGINS } from "@/lib/page-sizes";
import type { ResumeContent, Theme } from "@/types";

export function TemplateThumbnail({ templateId, content = SAMPLE_CONTENT, theme = SAMPLE_THEME }: { templateId: string; content?: ResumeContent; theme?: Theme }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const size = PAGE_SIZES[theme.pageSize] || PAGE_SIZES.a4;
  const margin = MARGINS[theme.margins] ?? MARGINS.normal;
  const Template = getTemplateComponent(templateId);
  return <div ref={ref} aria-hidden="true" inert className="relative w-full overflow-hidden bg-white" style={{ aspectRatio: `${size.width} / ${size.height}` }}>
    {width > 0 && <div className="pointer-events-none absolute left-0 top-0 overflow-hidden bg-white text-black" style={{ width: size.width, height: size.height, padding: margin, transformOrigin: "top left", transform: `scale(${width / size.width})` }}>
      <Template content={content} theme={theme} />
    </div>}
  </div>;
}
