"use client";

import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import type { AuthUser } from "@/lib/auth/types";
import { getInitials } from "@/lib/utils";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password required"),
  newPassword: z.string().min(8, "Must be at least 8 characters"),
});

export function ProfileForm({ user }: { user: AuthUser }) {
  const { name, setUser } = useAuthStore();
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);

  const profileForm = useForm({
    defaultValues: { name: name ?? user.name ?? "" },
    onSubmit: async ({ value }) => {
      setProfileMsg(null);
      try {
        await api.patch("/users/me", value);
        setUser({ ...user, name: value.name, email: user.email, role: user.role, userId: user.userId });
        setProfileMsg("Profile updated successfully");
      } catch {
        setProfileMsg("Failed to update profile");
      }
    },
  });

  const passwordForm = useForm({
    defaultValues: { currentPassword: "", newPassword: "" },
    onSubmit: async ({ value }) => {
      setPasswordMsg(null);
      try {
        await api.patch("/users/me/password", value);
        setPasswordMsg("Password changed successfully");
        passwordForm.reset();
      } catch {
        setPasswordMsg("Failed to change password");
      }
    },
  });

  return (
    <div className="flex flex-col gap-8">
      {/* Avatar placeholder */}
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-xl">
          {getInitials(name ?? user.email)}
        </div>
        <div>
          <p className="font-semibold text-text-primary">{name ?? user.email}</p>
          <p className="text-sm text-text-muted">{user.email}</p>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-accent/10 text-accent mt-1">
            {user.role}
          </span>
        </div>
      </div>

      {/* Profile form */}
      <section className="rounded-xl bg-bg-secondary border border-border p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4">Personal Info</h2>
        <form onSubmit={(e) => { e.preventDefault(); profileForm.handleSubmit(); }} className="flex flex-col gap-4">
          {profileMsg && (
            <div className={`rounded-lg px-4 py-3 text-sm ${profileMsg.includes("success") ? "bg-success/10 text-success" : "bg-error/10 text-error"}`}>
              {profileMsg}
            </div>
          )}
          <profileForm.Field name="name" validators={{ onChange: ({ value }) => {
            const r = profileSchema.shape.name.safeParse(value);
            return r.success ? undefined : r.error.errors[0]?.message;
          }}}>
            {(field) => (
              <Input
                label="Display name"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                error={field.state.meta.isTouched ? field.state.meta.errors[0]?.toString() : undefined}
              />
            )}
          </profileForm.Field>
          <profileForm.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
            {([canSubmit, isSubmitting]) => (
              <Button type="submit" loading={isSubmitting as boolean} disabled={!canSubmit} className="w-fit">
                Save changes
              </Button>
            )}
          </profileForm.Subscribe>
        </form>
      </section>

      {/* Password form */}
      <section className="rounded-xl bg-bg-secondary border border-border p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4">Change Password</h2>
        <form onSubmit={(e) => { e.preventDefault(); passwordForm.handleSubmit(); }} className="flex flex-col gap-4">
          {passwordMsg && (
            <div className={`rounded-lg px-4 py-3 text-sm ${passwordMsg.includes("success") ? "bg-success/10 text-success" : "bg-error/10 text-error"}`}>
              {passwordMsg}
            </div>
          )}
          <passwordForm.Field name="currentPassword">
            {(field) => (
              <Input
                label="Current password"
                type="password"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            )}
          </passwordForm.Field>
          <passwordForm.Field name="newPassword" validators={{ onChange: ({ value }) => {
            const r = passwordSchema.shape.newPassword.safeParse(value);
            return r.success ? undefined : r.error.errors[0]?.message;
          }}}>
            {(field) => (
              <Input
                label="New password"
                type="password"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                error={field.state.meta.isTouched ? field.state.meta.errors[0]?.toString() : undefined}
              />
            )}
          </passwordForm.Field>
          <passwordForm.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
            {([canSubmit, isSubmitting]) => (
              <Button type="submit" loading={isSubmitting as boolean} disabled={!canSubmit} className="w-fit">
                Change password
              </Button>
            )}
          </passwordForm.Subscribe>
        </form>
      </section>
    </div>
  );
}
