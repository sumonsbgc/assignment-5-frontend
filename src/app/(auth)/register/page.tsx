import type { Metadata } from "next";
import { RegisterForm } from "@/modules/auth/components/RegisterForm";
import Link from "next/link";
import { Film } from "lucide-react";

export const metadata: Metadata = { title: "Create Account" };

export default function RegisterPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="p-3 rounded-2xl bg-accent/10 border border-accent/20">
            <Film size={32} className="text-accent" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-text-primary">Create account</h1>
            <p className="text-text-secondary mt-1">Join CinePortal today</p>
          </div>
        </div>

        <div className="rounded-2xl bg-bg-secondary border border-border p-6 shadow-xl">
          <RegisterForm />
          <p className="mt-4 text-center text-sm text-text-muted">
            Already have an account?{" "}
            <Link href="/login" className="text-accent hover:text-accent-hover font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-text-muted px-2">
          New accounts start as <span className="font-medium text-text-secondary">User</span>.
          Staff roles (Moderator, Admin) are assigned by an existing admin from
          the <span className="font-medium text-text-secondary">Users & Roles</span> panel.
        </p>
      </div>
    </div>
  );
}
