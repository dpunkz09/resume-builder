import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";
import Link from "next/link";
import { BRAND } from "@/components/landing/brand";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign Up - Create Your Free Account",
  description: `Create a free account on ${BRAND.name} and start building your professional resume today. No credit card required.`,
  openGraph: {
    title: `Sign Up | ${BRAND.name}`,
    description: "Create your free account and build professional resumes in minutes.",
  },
  alternates: {
    canonical: "/signup",
  },
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2";

export default function SignupPage() {
  return (
    <AuthShell>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Create an account
          </h1>
          <p className="mt-2 text-slate-600">Start building your professional resume today.</p>

          <div className="mt-8">
            <SignupForm />
          </div>

          <p className="mt-8 text-sm text-slate-600">
            Already have an account?{" "}
            <Link
              href="/login"
              className={`rounded-sm font-medium text-brand underline underline-offset-4 hover:text-indigo-700 ${focusRing}`}
            >
              Sign in
            </Link>
          </p>
    </AuthShell>
  );
}