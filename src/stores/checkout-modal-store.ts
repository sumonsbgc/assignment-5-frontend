import { create } from "zustand";

export type CheckoutRequest =
  | { kind: "subscription"; plan: "MONTHLY" | "ANNUAL" }
  | { kind: "purchase"; movieId?: number; seriesId?: number };

interface CheckoutModalState {
  open: boolean;
  request: CheckoutRequest | null;
  openCheckout: (request: CheckoutRequest) => void;
  closeCheckout: () => void;
}

/**
 * Global handle for the embedded Stripe Checkout modal. Any component
 * can call `useCheckoutModal().openCheckout({ kind, ... })` to bring up
 * payment without navigating away.
 */
export const useCheckoutModal = create<CheckoutModalState>((set) => ({
  open: false,
  request: null,
  openCheckout: (request) => set({ open: true, request }),
  closeCheckout: () => set({ open: false, request: null }),
}));
