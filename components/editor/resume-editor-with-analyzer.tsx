"use client";
import type { Resume } from "@/db/schema";
import { ResumeEditor } from "./resume-editor";
export function ResumeEditorWithAnalyzer({ resume, userPlan }: { resume: Resume; userPlan: "free" | "pro" }) {
  return <ResumeEditor key={resume.id} resume={resume} userPlan={userPlan} />;
}
