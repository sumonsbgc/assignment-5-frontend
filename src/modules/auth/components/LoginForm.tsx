"use client";

import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { loginAction } from "@/app/actions/auth.action";
import { useAuthStore } from "@/stores/auth-store";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

interface LoginFormProps {
  /**
   * If provided, runs after a successful sign-in instead of the default
   * redirect. Used by the in-page auth modal so the user stays on the
   * page that triggered the gate.
   */
  onSuccess?: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm({
    defaultValues: { email: "", password: "" },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const result = await loginAction(value);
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
      if (onSuccess) {
        onSuccess();
        router.refresh();
        return;
      }
      const redirectTo = searchParams.get("redirect") ?? "/";
      router.push(redirectTo);
      router.refresh();
    },
  });

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }}
      className="flex flex-col gap-4"
    >
      {serverError && (
        <div className="rounded-lg bg-error/10 border border-error/20 px-4 py-3 text-sm text-error">
          {serverError}
        </div>
      )}

      <form.Field
        name="email"
        validators={{ onChange: ({ value }) => {
          const r = loginSchema.shape.email.safeParse(value);
          return r.success ? undefined : r.error.errors[0]?.message;
        }}}
      >
        {(field) => (
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={field.state.meta.isTouched ? field.state.meta.errors[0]?.toString() : undefined}
              className="pl-9"
            />
          </div>
        )}
      </form.Field>

      <form.Field
        name="password"
        validators={{ onChange: ({ value }) => {
          const r = loginSchema.shape.password.safeParse(value);
          return r.success ? undefined : r.error.errors[0]?.message;
        }}}
      >
        {(field) => (
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="current-password"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={field.state.meta.isTouched ? field.state.meta.errors[0]?.toString() : undefined}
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

      <div className="flex items-center justify-end">
        <a href="#" className="text-sm text-accent hover:text-accent-hover transition-colors">
          Forgot password?
        </a>
      </div>

      <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
        {([canSubmit, isSubmitting]) => (
          <Button type="submit" size="lg" loading={isSubmitting as boolean} disabled={!canSubmit} className="w-full mt-1">
            Sign in
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
