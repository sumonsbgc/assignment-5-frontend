import Link from "next/link";
import Image from "next/image";
import { Play, Info, Crown, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Movie } from "@/types";

interface HomeHeroProps {
  movie: Movie;
}

export function HomeHero({ movie }: HomeHeroProps) {
  return (
    <section className="relative h-[85vh] min-h-140 flex items-end overflow-hidden">
      <Image
        src={movie.backdropUrl ?? movie.posterUrl}
        alt={movie.title}
        fill
        priority
        className="object-cover scale-105"
        sizes="100vw"
      />
      {/* Gradient overlays for legible text */}
      <div className="absolute inset-0 bg-linear-to-r from-bg via-bg/85 via-40% to-transparent z-10" />
      <div className="absolute inset-0 bg-linear-to-t from-bg via-bg/60 via-30% to-transparent z-10" />

      <div className="relative z-20 max-w-7xl mx-auto px-4 pb-16 w-full">
        <div className="max-w-2xl flex flex-col gap-5">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="accent" className="gap-1">
              <Crown size={11} />
              Featured
            </Badge>
            {movie.isPremium && <Badge variant="default">Premium</Badge>}
            {movie.genres.slice(0, 3).map((g) => (
              <Badge key={g.id} variant="outline">
                {g.name}
              </Badge>
            ))}
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-text-primary leading-[0.95] tracking-tight">
            {movie.title}
          </h1>

          <div className="flex items-center gap-4 text-text-secondary text-sm">
            <span className="font-medium">{movie.year}</span>
            <span className="w-1 h-1 rounded-full bg-text-muted" />
            <span>{Math.floor(movie.duration / 60)}h {movie.duration % 60}m</span>
            {movie.averageRating > 0 && (
              <>
                <span className="w-1 h-1 rounded-full bg-text-muted" />
                <span className="flex items-center gap-1">
                  <Star size={14} className="fill-accent text-accent" />
                  {movie.averageRating.toFixed(1)}
                </span>
              </>
            )}
            <span className="w-1 h-1 rounded-full bg-text-muted" />
            <span className="text-text-muted">Dir. {movie.director}</span>
          </div>

          {movie.description && (
            <p className="text-text-secondary text-base md:text-lg max-w-xl leading-relaxed line-clamp-3">
              {movie.description}
            </p>
          )}

          <div className="flex items-center gap-3 mt-2">
            <Button size="lg" asChild>
              <Link href={`/watch/movie/${movie.id}`}>
                <Play size={18} className="fill-current" />
                Play Now
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href={`/movies/${movie.slug}`}>
                <Info size={18} />
                More Info
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
