import type { Metadata } from "next";
import { LoginForm } from "@/modules/auth/components/LoginForm";
import Link from "next/link";
import { Film, ShieldCheck } from "lucide-react";

export const metadata: Metadata = { title: "Sign In" };

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="p-3 rounded-2xl bg-accent/10 border border-accent/20">
            <Film size={32} className="text-accent" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-text-primary">Welcome back</h1>
            <p className="text-text-secondary mt-1">Sign in to your CinePortal account</p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-bg-secondary border border-border p-6 shadow-xl">
          <LoginForm />
          <p className="mt-4 text-center text-sm text-text-muted">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-accent hover:text-accent-hover font-medium transition-colors">
              Sign up
            </Link>
          </p>
        </div>

        <Link
          href="/admin/login"
          className="mt-6 flex items-center justify-center gap-1.5 text-xs text-text-muted hover:text-text-secondary transition-colors"
        >
          <ShieldCheck size={12} />
          Staff sign in
        </Link>
      </div>
    </div>
  );
}
