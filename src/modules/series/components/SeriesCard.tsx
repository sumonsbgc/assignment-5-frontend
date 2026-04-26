import Link from "next/link";
import Image from "next/image";
import { StarRating } from "@/components/ui/star-rating";
import { Badge } from "@/components/ui/badge";
import { Crown, Tv } from "lucide-react";
import type { Series } from "@/types";

interface SeriesCardProps {
  series: Series;
}

export function SeriesCard({ series }: SeriesCardProps) {
  const years = series.endYear
    ? `${series.startYear}–${series.endYear}`
    : `${series.startYear}–`;

  return (
    <Link
      href={`/series/${series.slug}`}
      className="group flex flex-col gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xl"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-bg-tertiary">
        <Image
          src={series.posterUrl}
          alt={series.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 16vw"
          placeholder={series.blurDataUrl ? "blur" : "empty"}
          blurDataURL={(series as Series & { blurDataUrl?: string }).blurDataUrl ?? undefined}
        />
        {series.isPremium && (
          <div className="absolute top-2 left-2">
            <Badge variant="accent" className="gap-1">
              <Crown size={10} />
              Premium
            </Badge>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
      <div className="flex flex-col gap-0.5 px-0.5">
        <h3 className="text-sm font-medium text-text-primary line-clamp-1 group-hover:text-accent transition-colors">
          {series.title}
        </h3>
        <div className="flex items-center justify-between">
          <span className="text-xs text-text-muted">{years}</span>
          {series.averageRating > 0 && (
            <StarRating rating={series.averageRating} size={12} />
          )}
        </div>
      </div>
    </Link>
  );
}
