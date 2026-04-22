"use client";

import { useRouter } from "next/navigation";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import { useAuthModal } from "@/stores/auth-modal-store";

interface WatchButtonProps {
  href: string;
  /** Premium titles need an active subscription / purchase to play. */
  isPremium?: boolean;
  /** Label override (e.g. "Watch — $2.99" or "Watch Free"). */
  label: string;
}

/**
 * Anonymous users get the auth modal; signed-in users navigate straight
 * to the watch page. For premium titles, the player still gates on
 * subscription/purchase server-side — this just handles the first step.
 */
export function WatchButton({ href, isPremium, label }: WatchButtonProps) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openAuthModal = useAuthModal((s) => s.openAuthModal);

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
    <Button size="lg" onClick={handleClick}>
      <Play size={18} className="fill-current" />
      {label}
    </Button>
  );
}
