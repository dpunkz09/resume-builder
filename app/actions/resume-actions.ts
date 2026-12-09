"use server";

import { db } from "@/db";
import { resumes, subscriptions } from "@/db/schema";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Theme } from "@/types";
import { ResumeDraftSchema, DraftThemeSchema } from "@/lib/resume-draft";
import { isTemplateId, isFreeTemplate } from "@/lib/template-catalog";

// Helper to get current user session
async function getSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return session;
}

// Helper to check user's plan and resume count
async function checkResumeLimit(userId: string) {
  // Get user's subscription
  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  const plan = subscription?.plan === "pro" && subscription.status === "active" ? "pro" : "free";
  const planLimits = plan === "pro" ? { resumeLimit: Infinity } : { resumeLimit: 1 };

  // If free plan, check resume count
  if (plan === "free") {
    const userResumes = await db.select().from(resumes).where(eq(resumes.userId, userId));

    if (userResumes.length >= planLimits.resumeLimit) {
      return {
        allowed: false,
        message: "Free plan limit: 1 resume. Upgrade to Pro for unlimited resumes.",
      };
    }
  }

  return { allowed: true };
}

// Create a new resume
export async function createResume() {
  const session = await getSession();

  // Check resume limit
  const limitCheck = await checkResumeLimit(session.user.id);
  if (!limitCheck.allowed) {
    return { error: limitCheck.message };
  }

  try {
    const [resume] = await db
      .insert(resumes)
      .values({
        userId: session.user.id,
        title: "Untitled Resume",
        templateId: "professional",
      })
      .returning();

    revalidatePath("/dashboard");
    return { success: true, resumeId: resume.id };
  } catch (_error) {
    return { error: "Failed to create resume" };
  }
}

// Get all user's resumes
export async function getUserResumes() {
  const session = await getSession();

  try {
    const userResumes = await db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, session.user.id))
      .orderBy(desc(resumes.updatedAt));

    return { success: true, resumes: userResumes };
  } catch (_error) {
    return { error: "Failed to fetch resumes" };
  }
}

// Rename a resume
export async function renameResume(resumeId: string, newTitle: string) {
  const session = await getSession();

  if (typeof newTitle !== "string" || !newTitle.trim() || newTitle.trim().length > 255) {
    return { error: "Title must contain 1–255 characters" };
  }

  try {
    const [resume] = await db
      .update(resumes)
      .set({
        title: newTitle.trim(),
        updatedAt: new Date(),
      })
      .where(and(eq(resumes.id, resumeId), eq(resumes.userId, session.user.id)))
      .returning();

    if (!resume) {
      return { error: "Resume not found" };
    }

    revalidatePath("/dashboard");
    return { success: true };
  } catch (_error) {
    return { error: "Failed to rename resume" };
  }
}

// Duplicate a resume
export async function duplicateResume(resumeId: string) {
  const session = await getSession();

  // Check resume limit
  const limitCheck = await checkResumeLimit(session.user.id);
  if (!limitCheck.allowed) {
    return { error: limitCheck.message };
  }

  try {
    // Get the original resume
    const [original] = await db
      .select()
      .from(resumes)
      .where(and(eq(resumes.id, resumeId), eq(resumes.userId, session.user.id)))
      .limit(1);

    if (!original) {
      return { error: "Resume not found" };
    }

    // Create duplicate
    const [duplicate] = await db
      .insert(resumes)
      .values({
        userId: session.user.id,
        title: `${original.title.slice(0, 248)} (Copy)`,
        templateId: original.templateId,
        theme: original.theme,
        content: original.content,
        isPublic: "false", // Always make copy private
      })
      .returning();

    revalidatePath("/dashboard");
    return { success: true, resumeId: duplicate.id };
  } catch (_error) {
    return { error: "Failed to duplicate resume" };
  }
}

// Delete a resume
export async function deleteResume(resumeId: string) {
  const session = await getSession();

  try {
    const [deleted] = await db
      .delete(resumes)
      .where(and(eq(resumes.id, resumeId), eq(resumes.userId, session.user.id)))
      .returning();

    if (!deleted) {
      return { error: "Resume not found" };
    }

    revalidatePath("/dashboard");
    return { success: true };
  } catch (_error) {
    return { error: "Failed to delete resume" };
  }
}

// Save the whole editor snapshot in one database operation. The owner check is
// performed on every mutation; no editor request can update another user's CV.
async function persistResume(resumeId: string, updates: { content?: unknown; templateId?: string; theme?: unknown }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { error: "Your session expired. Sign in again before saving." };
  try {
    const [current] = await db.select({ templateId: resumes.templateId }).from(resumes)
      .where(and(eq(resumes.id, resumeId), eq(resumes.userId, session.user.id))).limit(1);
    if (!current) return { error: "Resume not found" };
    const content = updates.content === undefined ? undefined : ResumeDraftSchema.safeParse(updates.content);
    const theme = updates.theme === undefined ? undefined : DraftThemeSchema.safeParse(updates.theme);
    if (content && !content.success) return { error: "Some resume data is invalid or too large. Please review your entries." };
    if (theme && !theme.success) return { error: "Invalid design settings." };
    if (updates.templateId !== undefined) {
      if (!isTemplateId(updates.templateId)) return { error: "Unknown template." };
      // Preserve a previously selected template on existing resumes, but don't
      // permit free users to switch to a new Pro layout via a direct request.
      if (updates.templateId !== current.templateId && !isFreeTemplate(updates.templateId)) {
        const [subscription] = await db.select().from(subscriptions).where(eq(subscriptions.userId, session.user.id)).limit(1);
        if (subscription?.plan !== "pro" || subscription.status !== "active") return { error: "This template requires an active Pro plan." };
      }
    }
    const [saved] = await db.update(resumes).set({
      ...(content?.success ? { content: content.data as typeof resumes.$inferSelect.content } : {}),
      ...(theme?.success ? { theme: theme.data } : {}),
      ...(updates.templateId !== undefined ? { templateId: updates.templateId } : {}),
      updatedAt: new Date(),
    }).where(and(eq(resumes.id, resumeId), eq(resumes.userId, session.user.id))).returning({ id: resumes.id });
    if (!saved) return { error: "Resume not found" };
    revalidatePath("/dashboard");
    revalidatePath(`/print/${resumeId}`);
    revalidatePath(`/resumes/${resumeId}/preview`);
    return { success: true };
  } catch { return { error: "Could not save your resume. Please try again." }; }
}
export async function saveResumeDraft(resumeId: string, content: unknown, templateId: string, theme: unknown) {
  return persistResume(resumeId, { content, templateId, theme });
}
export async function updateResumeContent(resumeId: string, content: unknown) {
  return persistResume(resumeId, { content });
}
export async function updateResumeTemplate(resumeId: string, templateId: string, theme: Theme) {
  return persistResume(resumeId, { templateId, theme });
}
