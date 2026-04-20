import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight, Sparkles, Star, Flame, Tv, Crown, Film } from "lucide-react";
import { getMovies } from "@/services/movies.service";
import { getSeriesList } from "@/services/series.service";
import { MovieCard } from "@/modules/movies/components/MovieCard";
import { SeriesCard } from "@/modules/series/components/SeriesCard";
import { MovieGridSkeleton } from "@/modules/shared/components/skeletons/MovieCardSkeleton";
import { HomeHero } from "@/modules/shared/components/HomeHero";
import { ContentRail } from "@/modules/shared/components/ContentRail";
import { GenrePillBar } from "@/modules/shared/components/GenrePillBar";
import { SubscriptionCTA } from "@/modules/shared/components/SubscriptionCTA";

// Revalidate the home page every 5 minutes — content changes infrequently.
export const revalidate = 300;

export default async function HomePage() {
  // Fetch the hero pick in parallel with the first rail (which is also visible above the fold).
  const [topRated, latest] = await Promise.all([
    getMovies({ limit: 12, sort: "rating", order: "desc" }),
    getMovies({ limit: 12, sort: "createdAt", order: "desc" }),
  ]);

  const featured = topRated.data[0] ?? latest.data[0];

  return (
    <div className="flex flex-col gap-12 pb-20">
      {/* Hero */}
      {featured && <HomeHero movie={featured} />}

      {/* Genre quick-filter pills */}
      <section className="max-w-7xl mx-auto px-4 w-full -mt-4">
        <GenrePillBar />
      </section>

      {/* Trending Now */}
      <RailSection
        title="Trending Now"
        icon={<Flame size={22} className="text-accent" />}
        viewAllHref="/movies?sort=rating&order=desc"
      >
        <Suspense fallback={<RailSkeleton />}>
          <MovieRail movies={topRated.data.slice(0, 12)} />
        </Suspense>
      </RailSection>

      {/* Genre rails */}
      <RailSection title="Horror Classics" icon={<Film size={22} />} viewAllHref="/movies?genre=horror">
        <Suspense fallback={<RailSkeleton />}>
          <MoviesByGenre genre="horror" />
        </Suspense>
      </RailSection>

      {/* Subscription CTA between rails */}
      <section className="max-w-7xl mx-auto px-4 w-full">
        <SubscriptionCTA />
      </section>

      {/* Series Spotlight */}
      <RailSection
        title="Series & Collections"
        icon={<Tv size={22} className="text-accent" />}
        viewAllHref="/series"
      >
        <Suspense fallback={<RailSkeleton />}>
          <SeriesRail />
        </Suspense>
      </RailSection>

      {/* Premium Picks */}
      <RailSection
        title="Premium Picks"
        icon={<Crown size={22} className="text-accent" />}
        viewAllHref="/movies?isPremium=true"
      >
        <Suspense fallback={<RailSkeleton />}>
          <PremiumMovies />
        </Suspense>
      </RailSection>

      {/* By Director / Curated rails */}
      <RailSection title="Sci-Fi Adventures" icon={<Sparkles size={22} />} viewAllHref="/movies?genre=sci-fi">
        <Suspense fallback={<RailSkeleton />}>
          <MoviesByGenre genre="sci-fi" />
        </Suspense>
      </RailSection>

      <RailSection title="Comedy Gold" icon={<Star size={22} />} viewAllHref="/movies?genre=comedy">
        <Suspense fallback={<RailSkeleton />}>
          <MoviesByGenre genre="comedy" />
        </Suspense>
      </RailSection>

      <RailSection title="Film Noir & Drama" icon={<Film size={22} />} viewAllHref="/movies?genre=noir">
        <Suspense fallback={<RailSkeleton />}>
          <MoviesByGenre genre="noir" />
        </Suspense>
      </RailSection>

      {/* New Releases (showing more, in a grid for variety) */}
      <section className="max-w-7xl mx-auto px-4 w-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="flex items-center gap-2 text-2xl font-bold text-text-primary">
            <Sparkles size={22} className="text-accent" />
            Recently Added
          </h2>
          <Link
            href="/movies?sort=createdAt&order=desc"
            className="flex items-center gap-1 text-accent hover:text-accent-hover text-sm font-medium transition-colors"
          >
            View all <ChevronRight size={16} />
          </Link>
        </div>
        <Suspense fallback={<MovieGridSkeleton count={6} />}>
          <RecentGrid movies={latest.data.slice(0, 6)} />
        </Suspense>
      </section>
    </div>
  );
}

/* ---------------- helpers ---------------- */

function RailSection({
  title,
  icon,
  viewAllHref,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  viewAllHref?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="max-w-7xl mx-auto px-4 w-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="flex items-center gap-2 text-xl md:text-2xl font-bold text-text-primary">
          {icon}
          {title}
        </h2>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="flex items-center gap-1 text-accent hover:text-accent-hover text-sm font-medium transition-colors"
          >
            View all <ChevronRight size={16} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function RailSkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="shrink-0 w-40 md:w-45">
          <div className="aspect-2/3 rounded-xl bg-bg-secondary animate-pulse" />
        </div>
      ))}
    </div>
  );
}

function MovieRail({ movies }: { movies: Awaited<ReturnType<typeof getMovies>>["data"] }) {
  if (movies.length === 0) return <p className="text-text-muted text-sm">Nothing here yet.</p>;
  return (
    <ContentRail>
      {movies.map((m) => (
        <div key={m.id} className="shrink-0 w-40 md:w-45 snap-start">
          <MovieCard movie={m} />
        </div>
      ))}
    </ContentRail>
  );
}

async function MoviesByGenre({ genre }: { genre: string }) {
  const result = await getMovies({ limit: 10, genre, sort: "rating", order: "desc" });
  return <MovieRail movies={result.data} />;
}

async function PremiumMovies() {
  const result = await getMovies({ limit: 10, isPremium: true, sort: "rating", order: "desc" });
  return <MovieRail movies={result.data} />;
}

async function SeriesRail() {
  const result = await getSeriesList({ limit: 10, sort: "createdAt", order: "desc" });
  if (result.data.length === 0) return <p className="text-text-muted text-sm">No series yet.</p>;
  return (
    <ContentRail>
      {result.data.map((s) => (
        <div key={s.id} className="shrink-0 w-50 md:w-60 snap-start">
          <SeriesCard series={s} />
        </div>
      ))}
    </ContentRail>
  );
}

function RecentGrid({ movies }: { movies: Awaited<ReturnType<typeof getMovies>>["data"] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {movies.map((m) => (
        <MovieCard key={m.id} movie={m} />
      ))}
    </div>
  );
}
