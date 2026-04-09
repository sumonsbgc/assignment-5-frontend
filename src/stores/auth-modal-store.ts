import { create } from "zustand";

interface AuthModalState {
  open: boolean;
  /** Message shown above the form — e.g. "Sign in to add to your watchlist". */
  message: string | null;
  /** Initial tab to show when the modal opens. */
  initialTab: "login" | "register";
  /** Fired after a successful sign-in. The opener typically retries
   * whatever action prompted the gate. */
  onAuthenticated: (() => void) | null;
  /**
   * Open the modal. Pass an optional message + post-auth callback. The
   * callback fires once the form succeeds; if the user closes the modal
   * without signing in, the callback is dropped.
   */
  openAuthModal: (opts?: {
    message?: string;
    initialTab?: "login" | "register";
    onAuthenticated?: () => void;
  }) => void;
  closeAuthModal: () => void;
  setTab: (tab: "login" | "register") => void;
}

export const useAuthModal = create<AuthModalState>((set) => ({
  open: false,
  message: null,
  initialTab: "login",
  onAuthenticated: null,
  openAuthModal: (opts) =>
    set({
      open: true,
      message: opts?.message ?? null,
      initialTab: opts?.initialTab ?? "login",
      onAuthenticated: opts?.onAuthenticated ?? null,
    }),
  closeAuthModal: () =>
    set({ open: false, message: null, onAuthenticated: null }),
  setTab: (tab) => set({ initialTab: tab }),
}));
