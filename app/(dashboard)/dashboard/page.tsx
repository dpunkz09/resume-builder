import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ResumeList } from "@/components/dashboard/resume-list";
import { getUserResumes } from "@/app/actions/resume-actions";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { getUserPlan } from "@/lib/subscription";
import { getReadiness } from "@/lib/resume-readiness";
import type { ResumeContent } from "@/types";
import type { Metadata } from "next";
import Link from "next/link";
import { FileText, LayoutTemplate, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your workspace", robots: { index: false, follow: false } };
export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const [result, userPlan] = await Promise.all([getUserResumes(), getUserPlan(session.user.id)]);
  const resumes = result.resumes || [];
  const complete = resumes.filter(r => getReadiness(r.content as ResumeContent).percent === 100).length;
  return <div className="min-h-screen bg-[#f5f7fb]">
    <DashboardHeader userName={session.user.name || session.user.email} userPlan={userPlan}/>
    <main className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 lg:px-10 lg:py-10">
      <p className="text-xs font-semibold uppercase tracking-[.16em] text-brand">Your career workspace</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Welcome back, {session.user.name?.trim().split(/\s+/)[0] || "there"}.</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">Manage your resumes and get your next application ready.</p>
      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        {[{ label: "My resumes", value: resumes.length, Icon: FileText, description: userPlan === "free" ? "1 resume on the Free plan" : "Unlimited on Pro" }, { label: "Available layouts", value: userPlan === "free" ? 5 : 9, Icon: LayoutTemplate, description: "Customize every document" }, { label: "Checklist completed", value: complete, Icon: CheckCircle2, description: "All content checks complete" }].map(({ label, value, Icon, description }) => <div key={label} className="app-card flex items-center gap-4 p-4 sm:p-5"><span className="rounded-xl bg-brand-soft p-3 text-brand"><Icon className="h-5 w-5"/></span><div className="min-w-0"><p className="text-xs font-medium text-slate-500">{label}</p><p className="text-2xl font-semibold tabular-nums text-slate-900">{value}</p><p className="text-xs text-slate-500">{description}</p></div></div>)}
      </div>
      {userPlan === "free" && <aside className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-100 bg-[#edf2ff] p-4 sm:p-5"><div className="flex items-start gap-3"><Sparkles className="mt-1 h-5 w-5 shrink-0 text-brand"/><div><p className="font-semibold text-slate-900">Make more room for your career</p><p className="mt-1 text-sm text-slate-600">Pro includes unlimited resumes, all nine templates and watermark-free PDF exports.</p></div></div><Link href="/pricing" className="app-button">View plans <ArrowRight className="h-4 w-4"/></Link></aside>}
      <div className="mt-9">{result.error ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{result.error}</div> : <ResumeList initialResumes={resumes} userPlan={userPlan}/>}</div>
    </main>
  </div>;
}
