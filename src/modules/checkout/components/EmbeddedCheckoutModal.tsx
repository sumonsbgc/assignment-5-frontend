"use client";

import { useEffect, useState } from "react";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";
import { Modal } from "@/components/ui/modal";
import { api } from "@/lib/api";

type CheckoutRequest =
  | { kind: "subscription"; plan: "MONTHLY" | "ANNUAL" }
  | { kind: "purchase"; movieId?: number; seriesId?: number };

interface EmbeddedCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  request: CheckoutRequest | null;
}

// Stripe.js singleton — one instance per page, reused across mounts.
let stripePromise: Promise<Stripe | null> | null = null;
function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    const pk = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (!pk) {
      console.warn("Missing NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY");
      stripePromise = Promise.resolve(null);
    } else {
      stripePromise = loadStripe(pk);
    }
  }
  return stripePromise;
}

/**
 * Renders Stripe Checkout inside our own modal. Backend creates a
 * `ui_mode: 'embedded'` Checkout session and returns `clientSecret`;
 * <EmbeddedCheckout> mounts the Stripe-hosted payment form in an iframe
 * — same PCI surface as redirect Checkout, no leaving the site.
 */
export function EmbeddedCheckoutModal({
  open,
  onClose,
  request,
}: EmbeddedCheckoutModalProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !request) {
      setClientSecret(null);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);

    const endpoint =
      request.kind === "subscription"
        ? "/checkout/subscription"
        : "/checkout/purchase";
    const body =
      request.kind === "subscription"
        ? { plan: request.plan, embedded: true }
        : {
            movieId: request.movieId,
            seriesId: request.seriesId,
            embedded: true,
          };

    api
      .post<{ clientSecret: string }>(endpoint, body)
      .then(({ clientSecret }) => setClientSecret(clientSecret))
      .catch((err: Error) => setError(err.message ?? "Couldn't start checkout"))
      .finally(() => setLoading(false));
  }, [open, request]);

  return (
    <Modal open={open} onClose={onClose} title="Complete payment" className="max-w-2xl">
      <div className="min-h-[420px] flex flex-col">
        {loading && (
          <div className="flex-1 flex items-center justify-center py-12">
            <div className="h-10 w-10 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          </div>
        )}

        {error && (
          <div className="flex-1 flex items-center justify-center py-12">
            <p className="text-error text-sm">{error}</p>
          </div>
        )}

        {clientSecret && !loading && (
          <div className="flex-1">
            <EmbeddedCheckoutProvider
              stripe={getStripe()}
              options={{ clientSecret }}
            >
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
          </div>
        )}

        <p className="mt-3 text-xs text-text-muted text-center">
          Test card{" "}
          <code className="px-1 py-0.5 rounded bg-bg-tertiary text-text-secondary">
            4242 4242 4242 4242
          </code>
          {" "}— any future expiry, any CVC.
        </p>
      </div>
    </Modal>
  );
}
