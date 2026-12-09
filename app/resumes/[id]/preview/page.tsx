import { db } from "@/db";
import { resumes } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ResumePreview } from "@/components/preview/resume-preview";
import { ResumeContent, Theme } from "@/types";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ResumePreviewPage({ params }: PageProps) {
  const { id } = await params;

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) notFound();
  // Private previews are accessible only to their owner.
  const [resume] = await db
    .select()
    .from(resumes)
    .where(and(eq(resumes.id, id), eq(resumes.userId, session.user.id)))
    .limit(1);

  if (!resume) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-white">
      <ResumePreview
        content={resume.content as ResumeContent}
        theme={resume.theme as Theme}
        templateId={resume.templateId}
      />
    </div>
  );
}
