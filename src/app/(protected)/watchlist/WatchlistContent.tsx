"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2, BookMarked } from "lucide-react";
import { useWatchlist } from "@/hooks/queries/useWatchlist";
import { useRemoveFromWatchlist } from "@/hooks/mutations/useToggleWatchlist";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/ui/star-rating";
import { MovieCardSkeleton } from "@/modules/shared/components/skeletons/MovieCardSkeleton";

export function WatchlistContent() {
  const { isAuthenticated } = useAuthStore();
  const { data, isLoading } = useWatchlist(isAuthenticated);
  const remove = useRemoveFromWatchlist();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <MovieCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  const items = data?.data ?? [];

  if (!items.length) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <BookMarked size={48} className="text-text-muted" />
        <div>
          <p className="text-lg font-semibold text-text-primary">Your watchlist is empty</p>
          <p className="text-text-muted mt-1">Add movies and series to watch later.</p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link href="/movies">Browse Movies</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/series">Browse Series</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {items.map((item) => {
        const content = item.movie ?? item.series;
        if (!content) return null;
        const type = item.movie ? "movies" : "series";
        return (
          <div key={item.id} className="group relative flex flex-col gap-2">
            <Link href={`/${type}/${content.slug}`} className="block relative aspect-[2/3] rounded-xl overflow-hidden bg-bg-secondary">
              <Image
                src={content.posterUrl}
                alt={content.title}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 200px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); remove.mutate(item.id); }}
                aria-label="Remove from watchlist"
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-white hover:bg-error transition-colors shadow-lg"
              >
                <Trash2 size={14} />
              </button>
            </Link>
            <div>
              <p className="text-sm font-medium text-text-primary truncate">{content.title}</p>
              <StarRating rating={content.averageRating} size={12} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
