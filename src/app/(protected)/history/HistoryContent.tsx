"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Clock, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import { formatDate, formatDuration } from "@/lib/utils";
import { MovieCardSkeleton } from "@/modules/shared/components/skeletons/MovieCardSkeleton";
import type { ViewingHistoryItem } from "@/types";

export function HistoryContent() {
  const { isAuthenticated } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ["history"],
    queryFn: () => api.get<{ data: ViewingHistoryItem[] }>("/history"),
    enabled: isAuthenticated,
  });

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
        <Clock size={48} className="text-text-muted" />
        <div>
          <p className="text-lg font-semibold text-text-primary">No viewing history yet</p>
          <p className="text-text-muted mt-1">Start watching movies and series to track your progress.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => {
        const isMovie = !!item.movie;
        const title = item.movie?.title ?? item.episode?.title ?? "Unknown";
        const poster = item.movie?.posterUrl;
        const duration = item.movie?.duration ?? item.episode?.duration ?? 0;
        const href = isMovie
          ? `/movies/${item.movie?.slug}`
          : `/series`;
        const progressPct = duration > 0 ? Math.round((item.progress / (duration * 60)) * 100) : 0;

        return (
          <div key={item.id} className="flex gap-4 rounded-xl bg-bg-secondary border border-border p-4 hover:border-accent/40 transition-colors">
            {poster && (
              <Link href={href} className="shrink-0">
                <div className="relative w-16 aspect-[2/3] rounded-lg overflow-hidden">
                  <Image
                    src={poster}
                    alt={title}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                </div>
              </Link>
            )}
            <div className="flex flex-col gap-1.5 flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link href={href} className="font-semibold text-text-primary hover:text-accent transition-colors truncate block">
                    {title}
                  </Link>
                  {item.episode && (
                    <p className="text-sm text-text-muted">
                      S{item.episode.season.number} E{item.episode.number}
                    </p>
                  )}
                </div>
                {item.completed && (
                  <CheckCircle2 size={16} className="text-success shrink-0 mt-0.5" />
                )}
              </div>
              {!item.completed && duration > 0 && (
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all"
                      style={{ width: `${Math.min(progressPct, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-text-muted whitespace-nowrap">{progressPct}%</span>
                </div>
              )}
              <div className="flex items-center gap-3 text-xs text-text-muted">
                {duration > 0 && <span>{formatDuration(duration)}</span>}
                <span>{formatDate(item.lastWatched)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
