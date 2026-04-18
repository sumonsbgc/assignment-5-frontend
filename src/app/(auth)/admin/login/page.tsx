import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { AdminLoginForm } from "@/modules/auth/components/AdminLoginForm";

export const metadata: Metadata = { title: "Staff Sign In" };

export default function AdminLoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="p-3 rounded-2xl bg-accent/10 border border-accent/30 shadow-lg shadow-accent/5">
            <ShieldCheck size={32} className="text-accent" />
          </div>
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-1">
              Staff Portal
            </p>
            <h1 className="text-2xl font-bold text-text-primary">
              Sign in to admin panel
            </h1>
            <p className="text-text-secondary mt-1 text-sm">
              Moderators and administrators only.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-bg-secondary border border-border p-6 shadow-xl">
          <AdminLoginForm />
        </div>

        <div className="mt-6 flex flex-col gap-3 text-center text-xs text-text-muted">
          <p>
            Not staff?{" "}
            <Link
              href="/login"
              className="text-accent hover:text-accent-hover font-medium transition-colors inline-flex items-center gap-1"
            >
              <ArrowLeft size={11} />
              Sign in as a regular user
            </Link>
          </p>
          <p className="px-2">
            Staff accounts are created by promoting a regular user from the
            <span className="font-medium text-text-secondary">
              {" "}Users &amp; Roles{" "}
            </span>
            panel inside the admin dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}
