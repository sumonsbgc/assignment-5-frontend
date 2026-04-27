import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSeriesBySlug } from "@/services/series.service";
import { StarRating } from "@/components/ui/star-rating";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReviewSkeleton } from "@/modules/shared/components/skeletons/ReviewSkeleton";
import { ReviewsSection } from "@/modules/reviews/components/ReviewsSection";
import { WatchlistButton } from "@/modules/shared/components/WatchlistButton";
import { WatchButton } from "@/modules/shared/components/WatchButton";
import { EpisodePlayLink } from "@/modules/series/components/EpisodePlayLink";
import { formatCurrency } from "@/lib/utils";
import { Crown, Calendar, Play, ChevronDown, Users } from "lucide-react";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const series = await getSeriesBySlug(slug);
    return { title: series.title, description: series.description ?? undefined };
  } catch {
    return { title: "Series not found" };
  }
}

export default async function SeriesDetailPage({ params }: PageProps) {
  const { slug } = await params;

  let series;
  try {
    series = await getSeriesBySlug(slug);
  } catch {
    notFound();
  }

  const years = series.endYear
    ? `${series.startYear}–${series.endYear}`
    : `${series.startYear}–Present`;

  return (
    <div className="min-h-screen">
      {series.backdropUrl && (
        <div className="relative h-[50vh] min-h-[400px] overflow-hidden">
          <Image src={series.backdropUrl} alt={`${series.title} backdrop`} fill className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="shrink-0">
            <div className="relative w-48 md:w-64 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl">
              <Image src={series.posterUrl} alt={series.title} fill className="object-cover" sizes="(max-width: 768px) 192px, 256px" priority />
            </div>
          </div>

          <div className="flex flex-col gap-4 flex-1">
            <div className="flex flex-wrap items-start gap-3">
              <h1 className="text-3xl md:text-4xl font-bold text-text-primary flex-1">{series.title}</h1>
              {series.isPremium && (
                <Badge variant="accent" className="gap-1 shrink-0"><Crown size={12} />Premium</Badge>
              )}
            </div>

            <div className="flex items-center gap-3">
              <StarRating rating={series.averageRating} size={20} />
              <span className="text-sm text-text-muted">({series.reviewCount} reviews)</span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary">
              <span className="flex items-center gap-1.5"><Calendar size={14} />{years}</span>
              <span>By {series.creator}</span>
              {series.seasons && <span>{series.seasons.length} Season{series.seasons.length !== 1 ? "s" : ""}</span>}
            </div>

            {series.cast.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-text-secondary">
                <Users size={14} />
                <span>{series.cast.slice(0, 4).join(", ")}{series.cast.length > 4 ? "…" : ""}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {series.genres.map((g) => (
                <Link key={g.id} href={`/series?genre=${g.slug}`}>
                  <Badge>{g.name}</Badge>
                </Link>
              ))}
            </div>

            {series.description && (
              <p className="text-text-secondary leading-relaxed max-w-2xl">{series.description}</p>
            )}

            {series.platforms.length > 0 && (
              <p className="text-sm text-text-muted">Available on: {series.platforms.join(", ")}</p>
            )}

            <div className="flex flex-wrap items-center gap-3 mt-2">
              {(() => {
                const firstEpisode = series.seasons?.[0]?.episodes?.[0];
                return firstEpisode ? (
                  <WatchButton
                    href={`/watch/episode/${firstEpisode.id}`}
                    isPremium={series.isPremium}
                    label={
                      series.isPremium
                        ? "Watch"
                        : series.price > 0
                          ? `Watch — ${formatCurrency(series.price)}`
                          : "Watch Free"
                    }
                  />
                ) : (
                  <Button size="lg" disabled>
                    <Play size={18} className="fill-current" />
                    No episodes yet
                  </Button>
                );
              })()}
              <WatchlistButton seriesId={series.id} />
            </div>
          </div>
        </div>

        {/* Seasons & Episodes */}
        {series.seasons && series.seasons.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-text-primary mb-6">Seasons & Episodes</h2>
            <div className="flex flex-col gap-4">
              {series.seasons.map((season) => (
                <details key={season.id} className="group rounded-xl bg-bg-secondary border border-border overflow-hidden">
                  <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-bg-tertiary transition-colors list-none">
                    <span className="font-semibold text-text-primary">
                      Season {season.number}{season.title ? ` — ${season.title}` : ""}
                      <span className="ml-2 text-sm font-normal text-text-muted">({season.episodes.length} episodes)</span>
                    </span>
                    <ChevronDown size={20} className="text-text-muted group-open:rotate-180 transition-transform" />
                  </summary>
                  <div className="border-t border-border divide-y divide-border">
                    {season.episodes.map((ep) => (
                      <div key={ep.id} className="flex items-center justify-between px-4 py-3 hover:bg-bg-tertiary/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-mono text-text-muted w-8 shrink-0">E{ep.number}</span>
                          <div>
                            <p className="text-sm font-medium text-text-primary">{ep.title}</p>
                            {ep.description && <p className="text-xs text-text-muted line-clamp-1">{ep.description}</p>}
                          </div>
                        </div>
                        <EpisodePlayLink episodeId={ep.id} isPremium={series.isPremium} />
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </div>
        )}

        {/* Reviews */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-text-primary mb-6">
            Reviews <span className="text-text-muted font-normal text-lg">({series.reviewCount})</span>
          </h2>
          <Suspense fallback={<div className="flex flex-col gap-4">{[1,2,3].map(i => <ReviewSkeleton key={i} />)}</div>}>
            <ReviewsSection seriesId={series.id} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
