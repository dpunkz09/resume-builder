import Link from "next/link";
import { FileText, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";
import { BRAND } from "@/components/landing/brand";
import { TemplateThumbnail } from "@/components/preview/template-thumbnail";

export function AuthShell({ children }: { children: ReactNode }) {
  return <div className="grid min-h-dvh bg-white lg:grid-cols-[1fr_.9fr]">
    <div className="flex min-w-0 flex-col"><header className="flex h-20 items-center px-5 sm:px-10"><Link href="/" className="inline-flex items-center gap-2 rounded-md font-semibold text-slate-900"><span className="rounded-lg bg-brand p-2.5 text-white"><FileText className="h-5 w-5"/></span><span>{BRAND.shortName}<span className="ml-1.5 text-sm font-medium text-slate-500">Resume</span></span></Link></header><main className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-10"><div className="w-full max-w-[420px]">{children}</div></main><footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 sm:px-10"><span>© {new Date().getFullYear()} {BRAND.shortName}</span><div className="flex gap-4"><Link href="/privacy" className="hover:underline">Privacy</Link><Link href="/terms" className="hover:underline">Terms</Link></div></footer></div>
    <aside className="relative hidden overflow-hidden bg-[#172b54] p-10 text-white lg:flex lg:flex-col lg:justify-center xl:p-16"><div aria-hidden="true" className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#3157d5]/60 blur-3xl"/><div className="relative mx-auto max-w-md"><p className="text-xs font-semibold uppercase tracking-[.16em] text-indigo-200">Build with confidence</p><h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight">Your experience deserves to stand out.</h2><div className="mt-8 max-w-[270px] rotate-2 overflow-hidden rounded-lg bg-white shadow-2xl ring-8 ring-white/10"><TemplateThumbnail templateId="classic"/></div><div className="mt-10 space-y-3 text-sm text-slate-200">{["Nine professional layouts", "Live editing and PDF export", "Start free and upgrade when ready"].map(label => <p key={label} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-indigo-200"/>{label}</p>)}</div></div></aside>
  </div>;
}
