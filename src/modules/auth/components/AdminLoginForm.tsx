"use client";

import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { staffLoginAction } from "@/app/actions/auth.action";
import { useAuthStore } from "@/stores/auth-store";
import { Eye, EyeOff, Mail, Lock, ShieldCheck } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

/**
 * Staff-only login form. Authenticates against the same backend
 * endpoint as the public LoginForm but blocks USER role accounts
 * server-side before issuing a cookie.
 *
 * Default landing after success is `/admin` — overridable via the
 * `?redirect=` query param (used by proxy.ts when bouncing
 * unauthenticated staff from an admin route).
 */
export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm({
    defaultValues: { email: "", password: "" },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const result = await staffLoginAction(value);
      if (result.error) {
        setServerError(result.error);
        return;
      }
      if (result.user) {
        setUser({
          userId: result.user.id,
          name: result.user.name,
          email: result.user.email,
          role: result.user.role,
          accessToken: result.accessToken ?? null,
        });
      }
      const redirectTo = searchParams.get("redirect") ?? "/admin";
      router.push(redirectTo);
      router.refresh();
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="flex flex-col gap-4"
    >
      {serverError && (
        <div className="rounded-lg bg-error/10 border border-error/20 px-4 py-3 text-sm text-error flex items-start gap-2">
          <ShieldCheck size={16} className="mt-0.5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <form.Field
        name="email"
        validators={{
          onChange: ({ value }) => {
            const r = loginSchema.shape.email.safeParse(value);
            return r.success ? undefined : r.error.errors[0]?.message;
          },
        }}
      >
        {(field) => (
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
            />
            <Input
              id="email"
              type="email"
              placeholder="staff@cineportal.com"
              autoComplete="email"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={
                field.state.meta.isTouched
                  ? field.state.meta.errors[0]?.toString()
                  : undefined
              }
              className="pl-9"
            />
          </div>
        )}
      </form.Field>

      <form.Field
        name="password"
        validators={{
          onChange: ({ value }) => {
            const r = loginSchema.shape.password.safeParse(value);
            return r.success ? undefined : r.error.errors[0]?.message;
          },
        }}
      >
        {(field) => (
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
            />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="current-password"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={
                field.state.meta.isTouched
                  ? field.state.meta.errors[0]?.toString()
                  : undefined
              }
              className="pl-9 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        )}
      </form.Field>

      <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
        {([canSubmit, isSubmitting]) => (
          <Button
            type="submit"
            size="lg"
            loading={isSubmitting as boolean}
            disabled={!canSubmit}
            className="w-full mt-1"
          >
            <ShieldCheck size={16} />
            Sign in to staff portal
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
