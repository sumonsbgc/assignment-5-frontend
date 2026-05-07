"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Crown, CheckCircle2, XCircle, CreditCard, Settings } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/auth-store";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Subscription, Purchase } from "@/types";

export function PurchasesContent() {
  const { isAuthenticated } = useAuthStore();
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  // After Stripe Elements redirects back here, sync the database with
  // Stripe's source of truth — this is what flips the new subscription
  // to ACTIVE / records the Purchase row when the local webhook listener
  // isn't running.
  useEffect(() => {
    const success = searchParams.get("success") === "1";
    const canceled = searchParams.get("canceled") === "1";
    const redirectStatus = searchParams.get("redirect_status");
    const paymentIntentId = searchParams.get("payment_intent");

    if (canceled) {
      toast.info("Checkout canceled. No charges were made.");
      router.replace("/purchases");
      return;
    }
    if (!success) return;

    if (redirectStatus === "succeeded" && paymentIntentId) {
      const sync = api
        .post<{ synced: boolean; kind?: "subscription" | "purchase" }>(
          "/checkout/sync",
          { paymentIntentId },
        )
        .then((result) => {
          if (result.synced) {
            toast.success(
              result.kind === "subscription"
                ? "Subscription active — premium titles unlocked."
                : "Payment successful — your access is active.",
            );
          } else {
            toast.info(
              "Payment is processing. Your access will unlock shortly.",
            );
          }
          queryClient.invalidateQueries({ queryKey: ["subscription"] });
          queryClient.invalidateQueries({ queryKey: ["purchases"] });
          queryClient.invalidateQueries({ queryKey: ["stream-info"] });
        })
        .catch(() => toast.error("Couldn't confirm payment. Please refresh."));

      // Strip the query string after the sync resolves so a reload doesn't
      // re-run it.
      sync.finally(() => router.replace("/purchases"));
    } else if (redirectStatus === "failed") {
      toast.error("Payment failed. Please try again.");
      router.replace("/purchases");
    } else {
      toast.success("Payment successful — your access is active.");
      queryClient.invalidateQueries({ queryKey: ["subscription"] });
      queryClient.invalidateQueries({ queryKey: ["purchases"] });
      router.replace("/purchases");
    }
  }, [searchParams, router, queryClient]);

  const { data: subData, refetch: refetchSub } = useQuery({
    queryKey: ["subscription"],
    queryFn: () => api.get<{ data: Subscription | null }>("/checkout/subscription/me"),
    enabled: isAuthenticated,
  });

  const { data: purchasesData } = useQuery({
    queryKey: ["purchases"],
    queryFn: () => api.get<{ data: Purchase[] }>("/checkout/purchases/me"),
    enabled: isAuthenticated,
  });

  const subscribe = (plan: "MONTHLY" | "ANNUAL") =>
    router.push(`/checkout?type=subscription&plan=${plan}`);

  const cancelMutation = useMutation({
    mutationFn: () => api.post("/checkout/subscription/cancel"),
    onSuccess: () => {
      toast.success("Subscription will cancel at period end.");
      refetchSub();
    },
    onError: (err: Error) => toast.error(err.message ?? "Couldn't cancel"),
  });

  const portalMutation = useMutation({
    mutationFn: () => api.post<{ url: string }>("/checkout/portal"),
    onSuccess: (data) => { window.location.href = data.url; },
    onError: (err: Error) => toast.error(err.message ?? "Couldn't open billing portal"),
  });

  const subscription = subData?.data;
  const purchases = purchasesData?.data ?? [];

  return (
    <div className="flex flex-col gap-8">
      {/* Subscription section */}
      <section className="rounded-xl bg-bg-secondary border border-border p-6">
        <div className="flex items-center gap-2 mb-4">
          <Crown size={20} className="text-accent" />
          <h2 className="text-xl font-bold text-text-primary">Subscription</h2>
        </div>

        {subscription ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={20} className="text-success" />
              <div>
                <p className="font-semibold text-text-primary">{subscription.plan} Plan — Active</p>
                <p className="text-sm text-text-muted">
                  Renews {formatDate(subscription.currentPeriodEnd)}
                  {subscription.cancelAtPeriodEnd && " (cancels at period end)"}
                </p>
              </div>
              <Badge variant="success" className="ml-auto">{subscription.status}</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => portalMutation.mutate()}
                loading={portalMutation.isPending}
              >
                <Settings size={16} />
                Manage Billing
              </Button>
              {!subscription.cancelAtPeriodEnd && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => cancelMutation.mutate()}
                  loading={cancelMutation.isPending}
                >
                  Cancel Subscription
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-text-secondary">
              Subscribe to unlock all premium content with unlimited streaming.
            </p>
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-[200px] rounded-xl border border-border p-4 flex flex-col gap-3">
                <div>
                  <p className="font-semibold text-text-primary">Monthly</p>
                  <p className="text-2xl font-bold text-accent">$9.99<span className="text-sm text-text-muted font-normal">/mo</span></p>
                </div>
                <Button
                  onClick={() => subscribe("MONTHLY")}
                  className="w-full"
                >
                  <CreditCard size={16} />
                  Subscribe
                </Button>
              </div>
              <div className="flex-1 min-w-[200px] rounded-xl border border-accent/40 bg-accent/5 p-4 flex flex-col gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-text-primary">Annual</p>
                    <Badge variant="accent">Save 17%</Badge>
                  </div>
                  <p className="text-2xl font-bold text-accent">$99.99<span className="text-sm text-text-muted font-normal">/yr</span></p>
                </div>
                <Button
                  onClick={() => subscribe("ANNUAL")}
                  className="w-full"
                >
                  <CreditCard size={16} />
                  Subscribe Annually
                </Button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Purchases section */}
      <section>
        <h2 className="text-xl font-bold text-text-primary mb-4">My Purchases</h2>
        {purchases.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center rounded-xl bg-bg-secondary border border-border">
            <XCircle size={40} className="text-text-muted" />
            <p className="text-text-secondary">No purchases yet.</p>
            <Button asChild variant="outline" size="sm">
              <Link href="/movies">Browse Movies</Link>
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {purchases.map((p) => {
              const content = p.movie ?? p.series;
              return (
                <div key={p.id} className="flex items-center gap-4 rounded-xl bg-bg-secondary border border-border p-4">
                  {content?.posterUrl && (
                    <div className="relative w-12 aspect-[2/3] rounded-lg overflow-hidden shrink-0">
                      <Image src={content.posterUrl} alt={content.title ?? ""} fill className="object-cover" sizes="48px" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-text-primary truncate">{content?.title ?? "Unknown"}</p>
                    <p className="text-sm text-text-muted">{formatDate(p.createdAt)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-semibold text-text-primary">{formatCurrency(p.amount / 100, p.currency)}</p>
                    <Badge variant={p.status === "COMPLETED" ? "success" : "default"}>{p.status}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
