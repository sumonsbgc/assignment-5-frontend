"use client";

import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { registerAction } from "@/app/actions/auth.action";
import { User, Mail, Lock, Eye, EyeOff } from "lucide-react";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
});

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ chars", ok: password.length >= 8 },
    { label: "Uppercase", ok: /[A-Z]/.test(password) },
    { label: "Number", ok: /[0-9]/.test(password) },
  ];
  const passed = checks.filter((c) => c.ok).length;
  const colors = ["bg-error", "bg-warning", "bg-success"];

  if (!password) return null;

  return (
    <div className="flex flex-col gap-1.5 mt-1">
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${i < passed ? colors[passed - 1] : "bg-border"}`}
          />
        ))}
      </div>
      <div className="flex gap-3">
        {checks.map((c) => (
          <span key={c.label} className={`text-xs ${c.ok ? "text-success" : "text-text-muted"}`}>
            {c.ok ? "\u2713" : "\u25CB"} {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

interface RegisterFormProps {
  /**
   * If provided, runs after a successful registration instead of the
   * default redirect to /login. The modal flow uses this to switch tabs
   * to "Login" with a success message.
   */
  onSuccess?: () => void;
}

export function RegisterForm({ onSuccess }: RegisterFormProps = {}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm({
    defaultValues: { name: "", email: "", password: "" },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const result = await registerAction(value);
      if (result.error) {
        setServerError(result.error);
        return;
      }
      if (onSuccess) {
        onSuccess();
        return;
      }
      router.push("/login?registered=true");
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
        name="name"
        validators={{ onChange: ({ value }) => {
          const r = registerSchema.shape.name.safeParse(value);
          return r.success ? undefined : r.error.errors[0]?.message;
        }}}
      >
        {(field) => (
          <div className="relative">
            <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <Input
              id="name"
              type="text"
              placeholder="Your full name"
              autoComplete="name"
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
        name="email"
        validators={{ onChange: ({ value }) => {
          const r = registerSchema.shape.email.safeParse(value);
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
          const r = registerSchema.shape.password.safeParse(value);
          return r.success ? undefined : r.error.errors[0]?.message;
        }}}
      >
        {(field) => (
          <>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Min. 8 characters"
                autoComplete="new-password"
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
            <PasswordStrength password={field.state.value} />
          </>
        )}
      </form.Field>

      <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
        {([canSubmit, isSubmitting]) => (
          <Button type="submit" size="lg" loading={isSubmitting as boolean} disabled={!canSubmit} className="w-full mt-2">
            Create account
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
