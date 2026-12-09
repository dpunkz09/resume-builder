"use client";

import { useState, useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { Resume } from "@/db/schema";
import type { ResumeContent, Theme } from "@/types";
import { EditorSidebar } from "./editor-sidebar";
import { ResumePreview } from "@/components/preview/resume-preview";
import { useResumeAutosave } from "@/hooks/use-resume-autosave";
import { ArrowLeft, Check, AlertCircle, Loader2, Eye, PanelLeftClose, PanelLeft, GripVertical, Edit3, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { AIResumeAnalyzer } from "@/components/ai/ai-resume-analyzer";
import { PAGE_SIZES } from "@/lib/page-sizes";
import { ExportButton } from "./export-button";

// Mobile Preview Component with Zoom Controls
function LivePreview({ content, theme, templateId }: { content: ResumeContent; theme: Theme; templateId: string }) {
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const paperWidth = (PAGE_SIZES[theme.pageSize] ?? PAGE_SIZES.a4).width;
  const fit = Math.min(1, Math.max(1, width - 40) / paperWidth);
  const scale = fit * zoom;

  const containerRef = useRef<HTMLDivElement>(null);
  const lastDistanceRef = useRef<number>(0);

  const handleZoomIn = () => setZoom((s) => Math.min(s + 0.25, 4));
  const handleZoomOut = () => setZoom((s) => Math.max(s - 0.25, 1));
  const handleResetZoom = () => setZoom(1);

  // Pinch-to-zoom support
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => setWidth(container.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const distance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        lastDistanceRef.current = distance;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && lastDistanceRef.current > 0) {
        e.preventDefault();
        const distance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );

        const scaleFactor = distance / lastDistanceRef.current;

        setZoom((s) => Math.max(1, Math.min(4, s * scaleFactor)));
        lastDistanceRef.current = distance;
      }
    };

    const handleTouchEnd = () => {
      lastDistanceRef.current = 0;
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd);

    container.addEventListener('touchcancel', handleTouchEnd);
    return () => {
      observer.disconnect();
      container.removeEventListener('touchcancel', handleTouchEnd);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  return (
    <div className="flex-1 min-h-0 overflow-hidden workspace-canvas relative flex flex-col">
      {/* Zoom Controls */}
      <div className="shrink-0 z-10 bg-white border-b border-slate-200 px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 sm:gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 mr-2"><Eye className="h-4 w-4 text-brand" /> Live preview</span>
          <button
            onClick={handleZoomOut}
            className="min-h-10 min-w-10 rounded-lg flex items-center justify-center disabled:opacity-40 hover:bg-zinc-100 transition-colors"
            disabled={zoom <= 1}
            aria-label="Zoom out"
          >
            <ZoomOut className="h-5 w-5 text-zinc-700" />
          </button>
          <span className="text-sm font-medium text-zinc-700 min-w-[44px] text-center">
            {width ? Math.round(scale * 100) + "%" : "..." }
          </span>
          <button
            onClick={handleZoomIn}
            className="min-h-10 min-w-10 rounded-lg flex items-center justify-center disabled:opacity-40 hover:bg-zinc-100 transition-colors"
            disabled={zoom >= 4}
            aria-label="Zoom in"
          >
            <ZoomIn className="h-5 w-5 text-zinc-700" />
          </button>
        </div>
        <button
          onClick={handleResetZoom}
          className="flex min-h-11 items-center gap-2 px-3 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors"
        >
          <Maximize2 className="h-4 w-4" />
          Fit
        </button>
      </div>

      {/* Preview Container */}
      <div ref={containerRef} className="min-h-0 flex-1 overflow-auto overscroll-contain [touch-action:pan-x_pan-y] pt-3">
        {width > 0 && <ResumePreview content={content} theme={theme} templateId={templateId} previewScale={scale} />}
      </div>
    </div>
  );
}

const desktopQuery = "(min-width: 64rem)";
function subscribeToDesktop(change: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

export function ResumeEditor({ resume, userPlan }: { resume: Resume; userPlan: "free" | "pro" }) {
  const router = useRouter();
  const [content, setContent] = useState(resume.content as ResumeContent);
  const [theme, setTheme] = useState(resume.theme as Theme);
  const [templateId, setTemplateId] = useState(resume.templateId);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(465);
  const desktop = useSyncExternalStore(subscribeToDesktop, () => window.matchMedia(desktopQuery).matches, () => false);
  const containerRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; width: number } | null>(null);
  const { dirty, saving, error, save } = useResumeAutosave(resume.id, { content, theme, templateId });
  const updateContent = useCallback((updates: Partial<ResumeContent>) => setContent(prev => ({ ...prev, ...updates })), []);
  const updateTheme = useCallback((updates: Partial<Theme>) => setTheme(prev => ({ ...prev, ...updates })), []);
  const safeSave = useCallback(() => { void save().catch(() => undefined); }, [save]);
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") { event.preventDefault(); safeSave(); }
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [safeSave]);
  const goBack = async () => {
    try { await save(); router.push("/dashboard"); }
    catch { if (window.confirm("Your latest changes could not be saved. Leave without saving?")) router.push("/dashboard"); }
  };
  const clampWidth = (value: number) => Math.max(340, Math.min(value, (containerRef.current?.clientWidth ?? 1280) - 380));
  const status = saving ? "Saving…" : error ? "Save failed" : dirty ? "Unsaved changes" : "All changes saved";
  return <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-[#f5f7fb] text-slate-900">
    <header className="relative z-40 shrink-0 border-b border-slate-200 bg-white">
      <div className="flex min-h-[68px] items-center justify-between gap-2 px-3 sm:px-5 lg:px-7 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <button type="button" onClick={goBack} className="app-icon border border-slate-200" aria-label="Save and return to dashboard" title="Back to resumes"><ArrowLeft className="h-5 w-5" /></button>
          <div className="min-w-0">
            <p className="hidden text-[10px] font-semibold uppercase tracking-[.14em] text-slate-500 sm:block">Resume workspace</p>
            <h1 className="truncate text-sm font-semibold sm:text-lg" title={resume.title}>{resume.title}</h1>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <span role="status" className={`hidden xl:flex items-center gap-1.5 text-xs ${error ? "text-red-700" : dirty || saving ? "text-slate-500" : "text-emerald-700"}`}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : error ? <AlertCircle className="h-4 w-4" /> : <Check className="h-4 w-4" />}{status}
          </span>
          <button type="button" onClick={safeSave} disabled={saving || !dirty} className="app-button hidden sm:inline-flex" title="Save now (Ctrl/Cmd+S)">Save</button>
          {userPlan === "pro" && <div className="hidden md:block"><AIResumeAnalyzer content={content} /></div>}
          <ExportButton resumeId={resume.id} onBeforeExport={save} />
          <button type="button" onClick={() => setSidebarCollapsed(v => !v)} aria-label={sidebarCollapsed ? "Show editor" : "Hide editor"} title={sidebarCollapsed ? "Show editor" : "Hide editor"} className="app-icon hidden lg:inline-flex">{sidebarCollapsed ? <PanelLeft className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}</button>
        </div>
      </div>
      <div role="status" className={`flex items-center gap-2 border-t border-slate-100 px-4 py-1.5 text-xs ${error ? "bg-red-50 text-red-700" : "text-slate-500 xl:hidden"}`}>
        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin"/> : error ? <AlertCircle className="h-3.5 w-3.5"/> : <Check className="h-3.5 w-3.5"/>}{error || status}
        {dirty && !saving && <button type="button" onClick={safeSave} className="ml-auto font-semibold text-brand underline">{error ? "Retry" : "Save now"}</button>}
      </div>
    </header>
    <div ref={containerRef} className="flex min-h-0 flex-1 overflow-hidden">
      <aside className={`${desktop ? sidebarCollapsed ? "hidden" : "flex" : mobileView === "edit" ? "flex" : "hidden"} min-h-0 shrink-0 flex-col bg-white w-full`} style={desktop ? { width: sidebarWidth, maxWidth: "calc(100% - 380px)" } : undefined}>
        <EditorSidebar content={content} theme={theme} templateId={templateId} resumeId={resume.id} userId={resume.userId} userPlan={userPlan} onUpdateContent={updateContent} onUpdateTheme={updateTheme} onUpdateTemplate={setTemplateId} />
      </aside>
      {desktop && !sidebarCollapsed && <div role="separator" aria-label="Resize editor" aria-orientation="vertical" aria-valuemin={340} aria-valuemax={Math.max(340, (containerRef.current?.clientWidth ?? 1280) - 380)} aria-valuenow={sidebarWidth} tabIndex={0}
        onPointerDown={e => { drag.current = { x: e.clientX, width: sidebarWidth }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={e => { if (drag.current) setSidebarWidth(clampWidth(drag.current.width + e.clientX - drag.current.x)); }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        onKeyDown={e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); setSidebarWidth(w => clampWidth(w + (e.key === "ArrowRight" ? 24 : -24))); } }}
        className="group flex w-2 shrink-0 cursor-col-resize touch-none items-center justify-center border-x border-slate-200 bg-slate-100 hover:bg-brand-soft"><GripVertical className="h-4 w-3 text-slate-400 group-hover:text-brand" /></div>}
      {(desktop || mobileView === "preview") && <main className="flex min-h-0 min-w-0 flex-1 flex-col"><LivePreview content={content} theme={theme} templateId={templateId} /></main>}
    </div>
    <nav aria-label="Editor view" className="grid shrink-0 grid-cols-2 gap-2 border-t border-slate-200 bg-white px-3 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] lg:hidden">
      <button aria-pressed={mobileView === "edit"} className={`app-button ${mobileView === "edit" ? "app-primary" : ""}`} onClick={() => setMobileView("edit")}><Edit3 className="h-4 w-4"/> Edit resume</button>
      <button aria-pressed={mobileView === "preview"} className={`app-button ${mobileView === "preview" ? "app-primary" : ""}`} onClick={() => setMobileView("preview")}><Eye className="h-4 w-4"/> Preview</button>
    </nav>
  </div>;
}
