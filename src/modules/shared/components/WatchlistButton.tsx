"use client";

import { BookMarked, BookmarkCheck } from "lucide-react";
import { useWatchlist } from "@/hooks/queries/useWatchlist";
import { useAddToWatchlist, useRemoveFromWatchlist } from "@/hooks/mutations/useToggleWatchlist";
import { useAuthStore } from "@/stores/auth-store";
import { useAuthModal } from "@/stores/auth-modal-store";
import { Button } from "@/components/ui/button";

interface WatchlistButtonProps {
  movieId?: number;
  seriesId?: number;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "outline" | "ghost";
}

export function WatchlistButton({ movieId, seriesId, size = "lg", variant = "outline" }: WatchlistButtonProps) {
  const { isAuthenticated } = useAuthStore();
  const openAuthModal = useAuthModal((s) => s.openAuthModal);
  const { data } = useWatchlist(isAuthenticated);
  const add = useAddToWatchlist();
  const remove = useRemoveFromWatchlist();

  const watchlistItem = data?.data.find(
    (item) =>
      (movieId && item.movieId === movieId) ||
      (seriesId && item.seriesId === seriesId)
  );

  const isInWatchlist = !!watchlistItem;

  const handleClick = () => {
    if (!isAuthenticated) {
      openAuthModal({
        message: "Sign in to save titles to your watchlist.",
        onAuthenticated: () => add.mutate({ movieId, seriesId }),
      });
      return;
    }
    if (isInWatchlist) {
      remove.mutate(watchlistItem.id);
    } else {
      add.mutate({ movieId, seriesId });
    }
  };

  const isPending = add.isPending || remove.isPending;

  return (
    <Button
      variant={isInWatchlist ? "secondary" : variant}
      size={size}
      onClick={handleClick}
      loading={isPending}
    >
      {isInWatchlist ? <BookmarkCheck size={18} /> : <BookMarked size={18} />}
      {isInWatchlist ? "In Watchlist" : "Add to Watchlist"}
    </Button>
  );
}
