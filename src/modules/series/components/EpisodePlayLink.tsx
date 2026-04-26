"use client";

import { useRouter } from "next/navigation";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import { useAuthModal } from "@/stores/auth-modal-store";

interface EpisodePlayLinkProps {
  episodeId: number;
  isPremium?: boolean;
}

/**
 * Per-episode Play button. Gates anonymous viewers via the AuthModal —
 * matches the behaviour of the larger Watch button on the series header.
 * Once signed in, the player on /watch/episode/:id handles entitlement
 * (premium → Paywall component).
 */
export function EpisodePlayLink({ episodeId, isPremium }: EpisodePlayLinkProps) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openAuthModal = useAuthModal((s) => s.openAuthModal);

  const href = `/watch/episode/${episodeId}`;

  const handleClick = () => {
    if (!isAuthenticated) {
      openAuthModal({
        message: isPremium
          ? "Sign in to start watching. Premium titles require a subscription or purchase."
          : "Sign in to start watching.",
        onAuthenticated: () => router.push(href),
      });
      return;
    }
    router.push(href);
  };

  return (
    <Button size="sm" variant="ghost" className="shrink-0" onClick={handleClick}>
      <Play size={14} className="fill-current" />
      Play
    </Button>
  );
}
