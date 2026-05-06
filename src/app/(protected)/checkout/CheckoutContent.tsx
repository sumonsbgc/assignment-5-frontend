"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { loadStripe, type Stripe, type StripeElementsOptions } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { ArrowLeft, ShieldCheck, AlertCircle, Lock, Crown, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

// Stripe.js singleton — load once per page session.
let stripePromise: Promise<Stripe | null> | null = null;
function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    const pk = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    stripePromise = pk ? loadStripe(pk) : Promise.resolve(null);
  }
  return stripePromise;
}

type IntentRequest =
  | { kind: "subscription"; plan: "MONTHLY" | "ANNUAL" }
  | { kind: "purchase"; movieId?: number; seriesId?: number };

interface IntentResponse {
  clientSecret: string;
  amount: number;
  currency: string;
  mode: "subscription" | "payment";
  plan?: "MONTHLY" | "ANNUAL";
  productName: string;
}

function parseRequest(params: URLSearchParams): IntentRequest | null {
  const type = params.get("type");
  if (type === "subscription") {
    const plan = params.get("plan");
    if (plan === "MONTHLY" || plan === "ANNUAL") return { kind: "subscription", plan };
    return null;
  }
  if (type === "purchase") {
    const movieId = params.get("movieId");
    const seriesId = params.get("seriesId");
    if (movieId) return { kind: "purchase", movieId: Number(movieId) };
    if (seriesId) return { kind: "purchase", seriesId: Number(seriesId) };
    return null;
  }
  return null;
}

// Stripe Elements `appearance` matched to the app's dark theme so the
// payment form feels native — same accent, same surfaces, same radii.
// Variables drive the bulk of the theming; rules patch specific selectors.
const appearance: StripeElementsOptions["appearance"] = {
  theme: "night",
  variables: {
    colorPrimary: "#f3c242",
    colorBackground: "#242424",
    colorText: "#f0f0f0",
    colorTextSecondary: "#a0a0a0",
    colorTextPlaceholder: "#666666",
    colorDanger: "#ef4444",
    colorIcon: "#a0a0a0",
    colorIconHover: "#f3c242",
    fontFamily:
      "var(--font-geist-sans), system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    fontWeightNormal: "500",
    fontSizeBase: "15px",
    spacingUnit: "4px",
    borderRadius: "10px",
  },
  rules: {
    ".Label": {
      color: "#a0a0a0",
      fontWeight: "500",
      fontSize: "13px",
      marginBottom: "6px",
    },
    ".Input": {
      backgroundColor: "#1a1a1a",
      border: "1px solid #333333",
      boxShadow: "none",
      padding: "12px 14px",
      transition: "border-color 120ms ease, box-shadow 120ms ease",
    },
    ".Input:hover": { borderColor: "#444444" },
    ".Input:focus": {
      borderColor: "#f3c242",
      boxShadow: "0 0 0 3px rgba(243, 194, 66, 0.18)",
    },
    ".Input--invalid": {
      borderColor: "#ef4444",
      boxShadow: "0 0 0 3px rgba(239, 68, 68, 0.18)",
    },
    ".Tab": {
      backgroundColor: "#1a1a1a",
      border: "1px solid #333333",
      padding: "10px 14px",
    },
    ".Tab:hover": { borderColor: "#444444", color: "#f0f0f0" },
    ".Tab--selected": {
      borderColor: "#f3c242",
      backgroundColor: "rgba(243, 194, 66, 0.08)",
      color: "#f3c242",
    },
    ".Tab--selected:focus": {
      boxShadow: "0 0 0 3px rgba(243, 194, 66, 0.18)",
    },
    ".TabIcon--selected": { fill: "#f3c242" },
    ".Block": {
      backgroundColor: "#1a1a1a",
      border: "1px solid #333333",
    },
    ".CheckboxInput": { backgroundColor: "#1a1a1a", borderColor: "#444444" },
    ".CheckboxInput--checked": { backgroundColor: "#f3c242", borderColor: "#f3c242" },
    ".Error": { color: "#ef4444", fontSize: "13px", marginTop: "6px" },
    ".RedirectText": { color: "#a0a0a0" },
    ".AccordionItem": { backgroundColor: "#1a1a1a", border: "1px solid #333333" },
  },
};

interface OrderSummaryProps {
  request: IntentRequest;
  intent: IntentResponse | null;
}

function OrderSummary({ request, intent }: OrderSummaryProps) {
  const planLabel =
    request.kind === "subscription"
      ? request.plan === "ANNUAL"
        ? "Annual subscription"
        : "Monthly subscription"
      : intent?.productName ?? "One-time purchase";
  const cadence =
    request.kind === "subscription"
      ? request.plan === "ANNUAL"
        ? "billed yearly"
        : "billed monthly"
      : "one-time payment";

  return (
    <aside className="rounded-xl bg-bg-secondary border border-border p-5 md:p-6 flex flex-col gap-4 h-fit">
      <div className="flex items-center gap-2">
        {request.kind === "subscription" ? (
          <Crown size={18} className="text-accent" />
        ) : (
          <Sparkles size={18} className="text-accent" />
        )}
        <h2 className="font-semibold text-text-primary">Order summary</h2>
      </div>

      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-text-primary">{planLabel}</p>
          <p className="text-xs text-text-muted mt-0.5">{cadence}</p>
        </div>
        <p className="text-base font-semibold text-text-primary whitespace-nowrap">
          {intent ? formatCurrency(intent.amount / 100) : "—"}
        </p>
      </div>

      {request.kind === "subscription" && (
        <ul className="flex flex-col gap-2 text-xs text-text-secondary">
          <li className="flex items-center gap-2">
            <span className="text-success">✓</span> Unlimited streaming, all premium titles
          </li>
          <li className="flex items-center gap-2">
            <span className="text-success">✓</span> Cancel any time
          </li>
          <li className="flex items-center gap-2">
            <span className="text-success">✓</span> Watch on web and mobile
          </li>
        </ul>
      )}

      <div className="h-px bg-border" />

      <div className="flex items-center justify-between">
        <p className="text-sm text-text-secondary">Total today</p>
        <p className="text-xl font-bold text-text-primary">
          {intent ? formatCurrency(intent.amount / 100) : "—"}
        </p>
      </div>

      <div className="flex items-center gap-2 text-xs text-text-muted">
        <Lock size={12} />
        <span>Payment secured by Stripe — your card never touches our servers.</span>
      </div>
    </aside>
  );
}

interface PaymentFormProps {
  intent: IntentResponse;
  returnUrl: string;
}

function PaymentForm({ intent, returnUrl }: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    setError(null);

    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl },
    });

    // If we reach this point, payment failed or required no redirect.
    if (stripeError) {
      setError(stripeError.message ?? "Payment failed. Please try again.");
      toast.error(stripeError.message ?? "Payment failed");
    }
    setSubmitting(false);
  };

  const cta =
    intent.mode === "subscription"
      ? `Subscribe — ${formatCurrency(intent.amount / 100)}`
      : `Pay ${formatCurrency(intent.amount / 100)}`;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <PaymentElement options={{ layout: "tabs" }} />

      {error && (
        <div className="rounded-lg bg-error/10 border border-error/20 px-4 py-3 text-sm text-error flex items-start gap-2">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={!stripe || submitting}
        loading={submitting}
        className="w-full"
      >
        <Lock size={16} />
        {cta}
      </Button>

      <p className="text-xs text-text-muted text-center">
        By confirming you agree to be charged{" "}
        <strong className="text-text-secondary">
          {formatCurrency(intent.amount / 100)}
        </strong>
        {intent.mode === "subscription"
          ? intent.plan === "ANNUAL"
            ? " every year until canceled."
            : " every month until canceled."
          : "."}
      </p>
    </form>
  );
}

/**
 * Custom in-app checkout. Uses Stripe Elements with PaymentElement and
 * the appearance API matched to the host theme — no Stripe-hosted page,
 * no redirect away from CinePortal. On success, Stripe handles the
 * `return_url` redirect to /purchases?success=1, where the toast +
 * webhook-driven DB update kick in.
 */
export function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [intent, setIntent] = useState<IntentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const request = useMemo(
    () => parseRequest(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );

  useEffect(() => {
    if (!request) {
      setError("Missing or invalid checkout parameters.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    const body =
      request.kind === "subscription"
        ? { kind: "subscription", plan: request.plan }
        : {
            kind: "purchase",
            movieId: request.movieId,
            seriesId: request.seriesId,
          };

    api
      .post<IntentResponse>("/checkout/intent", body)
      .then(setIntent)
      .catch((err: Error) => setError(err.message ?? "Couldn't start checkout"))
      .finally(() => setLoading(false));
  }, [request]);

  const elementsOptions = useMemo<StripeElementsOptions | null>(
    () => (intent ? { clientSecret: intent.clientSecret, appearance } : null),
    [intent],
  );

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors w-fit"
      >
        <ArrowLeft size={14} />
        Back
      </button>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
            Complete your payment
          </h1>
          <p className="text-sm text-text-secondary inline-flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-success" />
            Secured by Stripe
          </p>
        </div>
        <Badge variant="accent" className="gap-1">
          <Lock size={12} />
          PCI-compliant
        </Badge>
      </div>

      <div className="grid md:grid-cols-[1fr_320px] gap-6 items-start">
        {/* Payment form */}
        <div className="rounded-xl bg-bg-secondary border border-border p-5 md:p-6">
          {loading && (
            <div className="flex items-center justify-center py-16">
              <div className="h-10 w-10 rounded-full border-2 border-accent border-t-transparent animate-spin" />
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
              <AlertCircle size={32} className="text-error" />
              <p className="text-text-primary font-medium">{error}</p>
              <Button variant="outline" asChild>
                <Link href="/purchases">Back to purchases</Link>
              </Button>
            </div>
          )}

          {intent && elementsOptions && !loading && !error && (
            <Elements stripe={getStripe()} options={elementsOptions}>
              <PaymentForm
                intent={intent}
                returnUrl={`${window.location.origin}/purchases?success=1`}
              />
            </Elements>
          )}
        </div>

        {/* Order summary */}
        {request && <OrderSummary request={request} intent={intent} />}
      </div>

      <p className="text-xs text-text-muted text-center">
        Test card{" "}
        <code className="px-1 py-0.5 rounded bg-bg-tertiary text-text-secondary">
          4242 4242 4242 4242
        </code>
        {" "}— any future expiry, any CVC.
      </p>
    </div>
  );
}
