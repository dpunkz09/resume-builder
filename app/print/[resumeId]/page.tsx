import { db } from "@/db";
import { resumes } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ResumeContent, Theme } from "@/types";
import { ResumePreview } from "@/components/preview/resume-preview";
import { PAGE_SIZES } from "@/lib/page-sizes";
import { verifyPrintToken } from "@/lib/print-token";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" as const };

type PrintPageProps = {
  params: Promise<{ resumeId: string }>;
  searchParams: Promise<{ token?: string }>;
};

export default async function PrintPage({ params, searchParams }: PrintPageProps) {
  const { resumeId } = await params;
  const { token } = await searchParams;

  // Simple token validation
  if (!verifyPrintToken(resumeId, token)) {
    notFound();
  }

  // Fetch resume
  const [resume] = await db.select().from(resumes).where(eq(resumes.id, resumeId)).limit(1);

  if (!resume) {
    notFound();
  }

  const content = resume.content as ResumeContent;
  const theme = (resume.theme || {}) as Theme;
  const pageSizeKey = (theme.pageSize as keyof typeof PAGE_SIZES) || "a4";
  const size = PAGE_SIZES[pageSizeKey] ?? PAGE_SIZES.a4;

  return (
    <div className="print-root">
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @page {
              size: ${size.widthStr} ${size.heightStr};
              margin: 0;
            }
            
            /* Only reset the document root, not all elements */
            html, body, #__next, .print-root {
              margin: 0 !important;
              padding: 0 !important;
              background: white !important;
              min-height: auto !important;
            }
            
            html, body {
              width: ${size.width}px !important;
            }
            
            /* Ensure colors print correctly */
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              box-sizing: border-box;
            }
            
            /* Page break rules */
            .page-sheet {
              page-break-after: always;
              break-after: page;
            }
            .page-sheet:last-child {
              page-break-after: avoid;
              break-after: avoid;
            }
          `,
        }}
      />
      <ResumePreview
        content={content}
        theme={theme}
        templateId={resume.templateId}
        isPrint={true}
      />
    </div>
  );
}
