"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";
import { useAuthModal } from "@/stores/auth-modal-store";
import { useAuthStore } from "@/stores/auth-store";
import { Film } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Globally-mounted auth gate. Any client component can call
 * `useAuthModal().openAuthModal({ message, onAuthenticated })` to bring
 * up sign-in / sign-up tabs without navigating away from the current
 * page. The provided callback fires once the user is signed in — the
 * opener uses it to retry the action that prompted the gate (e.g.
 * navigating to /watch or adding to watchlist).
 */
export function AuthModal() {
  const { open, message, initialTab, onAuthenticated, closeAuthModal, setTab } =
    useAuthModal();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [tab, setLocalTab] = useState<"login" | "register">(initialTab);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  // Sync local tab with whatever the opener requested.
  useEffect(() => {
    if (open) setLocalTab(initialTab);
  }, [open, initialTab]);

  // If the user signs in from anywhere else while the modal is open
  // (e.g. they had a stale session that just rehydrated), close it.
  useEffect(() => {
    if (open && isAuthenticated) {
      onAuthenticated?.();
      closeAuthModal();
    }
  }, [open, isAuthenticated, onAuthenticated, closeAuthModal]);

  const handleTabSwitch = (next: "login" | "register") => {
    setLocalTab(next);
    setTab(next);
    setRegisteredEmail(null);
  };

  return (
    <Modal open={open} onClose={closeAuthModal} className="max-w-md p-0">
      <div className="flex flex-col gap-5 px-6 py-7">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-accent/10 text-accent">
            <Film size={22} />
          </div>
          <h2 className="text-xl font-bold text-text-primary">
            {tab === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-sm text-text-secondary">
            {message ??
              (tab === "login"
                ? "Sign in to continue."
                : "Join CinePortal in seconds — free.")}
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-lg border border-border bg-bg overflow-hidden">
          {(["login", "register"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleTabSwitch(t)}
              className={cn(
                "py-2 text-sm font-medium transition-colors",
                tab === t
                  ? "bg-bg-tertiary text-text-primary"
                  : "text-text-muted hover:text-text-secondary",
              )}
            >
              {t === "login" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>

        {registeredEmail && tab === "login" && (
          <div className="rounded-lg bg-success/10 border border-success/20 px-4 py-3 text-sm text-success">
            Account created. Sign in as <strong>{registeredEmail}</strong>.
          </div>
        )}

        {tab === "login" ? (
          <LoginForm
            onSuccess={() => {
              onAuthenticated?.();
              closeAuthModal();
            }}
          />
        ) : (
          <RegisterForm
            onSuccess={() => {
              setRegisteredEmail("your new account");
              handleTabSwitch("login");
            }}
          />
        )}
      </div>
    </Modal>
  );
}
