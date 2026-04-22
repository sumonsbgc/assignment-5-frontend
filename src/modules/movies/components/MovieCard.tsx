import Link from "next/link";
import Image from "next/image";
import { StarRating } from "@/components/ui/star-rating";
import { Badge } from "@/components/ui/badge";
import { formatDuration } from "@/lib/utils";
import { Crown, Play } from "lucide-react";
import type { Movie } from "@/types";

interface MovieCardProps {
  movie: Movie;
}

export function MovieCard({ movie }: MovieCardProps) {
  return (
    <Link
      href={`/movies/${movie.slug}`}
      className="group flex flex-col gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xl"
    >
      <div className="relative aspect-2/3 overflow-hidden rounded-xl bg-bg-tertiary ring-1 ring-border/50 group-hover:ring-accent/60 transition-all">
        <Image
          src={movie.posterUrl}
          alt={movie.title}
          fill
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 16vw"
          placeholder={movie.blurDataUrl ? "blur" : "empty"}
          blurDataURL={movie.blurDataUrl ?? undefined}
        />

        {/* Top-left badges */}
        <div className="absolute top-2 left-2 flex gap-1">
          {movie.isPremium && (
            <Badge variant="accent" className="gap-1 shadow-lg">
              <Crown size={10} />
              Premium
            </Badge>
          )}
        </div>

        {/* Hover overlay: darken + play icon */}
        <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
          <div className="w-12 h-12 rounded-full bg-accent/95 backdrop-blur-sm flex items-center justify-center shadow-xl">
            <Play size={20} className="fill-bg text-bg ml-0.5" />
          </div>
        </div>

        {/* Hover info strip at bottom of poster */}
        <div className="absolute bottom-0 inset-x-0 p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
          <div className="flex items-center justify-between gap-2 text-xs text-white">
            <span className="font-medium">{movie.year}</span>
            {movie.averageRating > 0 && (
              <span className="flex items-center gap-1 font-medium">
                ⭐ {movie.averageRating.toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-0.5 px-0.5">
        <h3 className="text-sm font-medium text-text-primary line-clamp-1 group-hover:text-accent transition-colors">
          {movie.title}
        </h3>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-text-muted truncate">
            {movie.year} · {formatDuration(movie.duration)}
          </span>
          {movie.averageRating > 0 && <StarRating rating={movie.averageRating} size={12} />}
        </div>
      </div>
    </Link>
  );
}
