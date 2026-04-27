import { Suspense } from "react";
import { getSeriesList } from "@/services/series.service";
import { getGenres } from "@/services/genres.service";
import { SeriesCard } from "@/modules/series/components/SeriesCard";
import { MovieGridSkeleton } from "@/modules/shared/components/skeletons/MovieCardSkeleton";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Series" };

interface PageProps {
  searchParams: Promise<Record<string, string>>;
}

export default async function SeriesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const genres = await getGenres();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-text-primary">Series</h1>
      </div>

      <div className="flex flex-wrap gap-3 mb-8">
        {genres.map((genre) => (
          <a
            key={genre.id}
            href={`/series?genre=${genre.slug}`}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              params.genre === genre.slug
                ? "bg-accent text-bg"
                : "bg-bg-secondary text-text-secondary hover:bg-bg-tertiary hover:text-text-primary border border-border"
            }`}
          >
            {genre.name}
          </a>
        ))}
      </div>

      <Suspense fallback={<MovieGridSkeleton count={20} />}>
        <SeriesList searchParams={params} />
      </Suspense>
    </div>
  );
}

async function SeriesList({ searchParams }: { searchParams: Record<string, string> }) {
  const result = await getSeriesList({
    genre: searchParams.genre,
    sort: searchParams.sort as "rating" | "startYear" | "title" | "createdAt",
    order: searchParams.order as "asc" | "desc",
    search: searchParams.search,
    limit: 24,
  });

  if (result.data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-text-muted">
        <p className="text-lg">No series found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {result.data.map((s) => <SeriesCard key={s.id} series={s} />)}
    </div>
  );
}
