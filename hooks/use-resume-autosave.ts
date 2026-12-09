"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { saveResumeDraft } from "@/app/actions/resume-actions";
import type { ResumeContent, Theme } from "@/types";

export type ResumeDraft = { content: ResumeContent; theme: Theme; templateId: string };
export function useResumeAutosave(resumeId: string, draft: ResumeDraft) {
  const key = JSON.stringify(draft);
  const [savedKey, setSavedKey] = useState(key);
  const persisted = useRef(key);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = key !== savedKey;
  const save = useCallback(() => {
    const snapshot = JSON.parse(key) as ResumeDraft;
    const job = queue.current.catch(() => undefined).then(async () => {
      if (persisted.current === key) return;
      setSaving(true);
      setError(null);
      try {
        const result = await saveResumeDraft(resumeId, snapshot.content, snapshot.templateId, snapshot.theme);
        if (result.error) throw new Error(result.error);
        persisted.current = key;
        setSavedKey(key);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unable to save. Try again.";
        setError(message);
        throw new Error(message);
      } finally { setSaving(false); }
    });
    queue.current = job.catch(() => undefined);
    return job;
  }, [resumeId, key]);
  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(() => { void save().catch(() => undefined); }, 900);
    return () => clearTimeout(timer);
  }, [key, dirty, save]);
  useEffect(() => {
    if (!dirty && !saving) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, saving]);
  return { dirty, saving, error, save };
}
