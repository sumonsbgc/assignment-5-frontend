"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Crown, CreditCard, Sparkles, ArrowLeft, ShieldCheck, CheckCircle2, Play } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

interface StreamInfo {
  contentType: "movie" | "episode";
  title: string;
  seriesTitle?: string;
  episodeTitle?: string;
  posterUrl: string | null;
  description?: string | null;
  isPremium: boolean;
  price: number;
  hasAccess: boolean;
  isAuthenticated: boolean;
  purchaseTarget: { movieId?: number; seriesId?: number };
}

interface PaywallProps {
  contentType: "movie" | "episode";
  contentId: number;
  /** Lets the player retry the manifest fetch after the user resolves the gate. */
  onRetry?: () => void;
}

/**
 * Shown in place of the player when the backend returns 403 — the user
 * is signed in but lacks an active subscription / purchase for this
 * title. Offers two paths:
 *   1. Subscribe (monthly $9.99 / annual $99.99) — unlocks everything
 *   2. Buy this title once at its individual price
 * Both fan out to Stripe Checkout via the existing /checkout endpoints.
 */
export function Paywall({ contentType, contentId, onRetry }: PaywallProps) {
  const { data: info, isLoading } = useQuery<StreamInfo>({
    queryKey: ["stream-info", contentType, contentId],
    queryFn: () => api.get<StreamInfo>(`/stream/${contentType}/${contentId}/info`),
    staleTime: 30_000,
    refetchOnMount: "always",
  });

  const router = useRouter();

  const subscribe = (plan: "MONTHLY" | "ANNUAL") =>
    router.push(`/checkout?type=subscription&plan=${plan}`);

  const buy = () => {
    if (!info) return;
    const { movieId, seriesId } = info.purchaseTarget;
    const params = new URLSearchParams({ type: "purchase" });
    if (movieId) params.set("movieId", String(movieId));
    if (seriesId) params.set("seriesId", String(seriesId));
    router.push(`/checkout?${params.toString()}`);
  };

  if (isLoading) {
    return (
      <div className="w-full aspect-video flex items-center justify-center bg-bg-secondary rounded-xl border border-border">
        <div className="animate-pulse text-text-muted">Loading paywall…</div>
      </div>
    );
  }

  // Already entitled — surface a confirmation state instead of the
  // Subscribe/Buy buttons (which would be confusing). Player can retry
  // the manifest via onRetry to actually start playback.
  if (info?.hasAccess) {
    return (
      <div className="w-full rounded-xl bg-bg-secondary border border-border p-8 flex flex-col items-center text-center gap-4">
        <div className="flex items-center justify-center w-14 h-14 rounded-full bg-success/10 text-success">
          <CheckCircle2 size={28} />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold text-text-primary">
            You&apos;re all set
          </h2>
          <p className="text-sm text-text-secondary max-w-md">
            Your subscription covers this title. Press play to start watching.
          </p>
        </div>
        <Button size="lg" onClick={onRetry}>
          <Play size={16} className="fill-current" />
          Play now
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full rounded-xl bg-gradient-to-br from-bg-secondary to-bg-tertiary border border-border overflow-hidden">
      <div className="grid md:grid-cols-[260px_1fr] gap-0">
        {info?.posterUrl && (
          <div className="relative aspect-[2/3] md:aspect-auto md:h-full bg-bg shrink-0">
            <Image
              src={info.posterUrl}
              alt={info.title}
              fill
              className="object-cover"
              sizes="260px"
              priority
            />
          </div>
        )}

        <div className="flex flex-col gap-5 p-6 md:p-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors w-fit"
          >
            <ArrowLeft size={14} />
            Back to catalog
          </Link>

          <div className="flex flex-col gap-2">
            <Badge variant="accent" className="gap-1 w-fit">
              <Crown size={12} />
              Premium
            </Badge>
            <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
              {info?.title ?? "Premium title"}
            </h1>
            {info?.description && (
              <p className="text-sm text-text-secondary line-clamp-3 max-w-prose">
                {info.description}
              </p>
            )}
          </div>

          <div className="h-px bg-border" />

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <Sparkles size={14} className="text-accent" />
              <span>Subscribe — unlimited access to all premium titles</span>
            </div>
            <div className="flex flex-wrap items-stretch gap-3">
              <Button
                size="lg"
                onClick={() => subscribe("MONTHLY")}
                className="flex-1 min-w-[180px]"
              >
                <CreditCard size={16} />
                Monthly — $9.99
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => subscribe("ANNUAL")}
                className="flex-1 min-w-[180px]"
              >
                <CreditCard size={16} />
                Annual — $99.99
              </Button>
            </div>
          </div>

          {info && info.price > 0 && (
            <>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs uppercase tracking-wider text-text-muted">or</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                  <ShieldCheck size={14} className="text-success" />
                  <span>
                    Buy just this {info.contentType === "episode" ? "series" : "title"} once
                  </span>
                </div>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={buy}
                  className="w-fit"
                >
                  Buy for {formatCurrency(info.price)}
                </Button>
              </div>
            </>
          )}

          <p className="text-xs text-text-muted">
            Secured by Stripe. Use test card{" "}
            <code className="px-1 py-0.5 rounded bg-bg-tertiary text-text-secondary">
              4242 4242 4242 4242
            </code>
            {" "}with any future expiry + any CVC.
          </p>
        </div>
      </div>
    </div>
  );
}
