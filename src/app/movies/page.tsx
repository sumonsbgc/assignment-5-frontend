import { Suspense } from "react";
import { getMovies } from "@/services/movies.service";
import { getGenres } from "@/services/genres.service";
import { MovieGrid } from "@/modules/movies/components/MovieGrid";
import { MovieGridSkeleton } from "@/modules/shared/components/skeletons/MovieCardSkeleton";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Movies" };

interface PageProps {
  searchParams: Promise<Record<string, string>>;
}

export default async function MoviesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const genres = await getGenres();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-text-primary">Movies</h1>
        <span className="text-text-muted text-sm">Filter by genre, year, rating</span>
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap gap-3 mb-8">
        {genres.map((genre) => (
          <a
            key={genre.id}
            href={`/movies?genre=${genre.slug}`}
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
        <MovieList searchParams={params} />
      </Suspense>
    </div>
  );
}

async function MovieList({ searchParams }: { searchParams: Record<string, string> }) {
  const movies = await getMovies({
    genre: searchParams.genre,
    sort: searchParams.sort as "rating" | "year" | "title" | "createdAt",
    order: searchParams.order as "asc" | "desc",
    search: searchParams.search,
    yearMin: searchParams.yearMin ? parseInt(searchParams.yearMin) : undefined,
    yearMax: searchParams.yearMax ? parseInt(searchParams.yearMax) : undefined,
    ratingMin: searchParams.ratingMin ? parseFloat(searchParams.ratingMin) : undefined,
    limit: 24,
  });

  return <MovieGrid movies={movies.data} emptyMessage="No movies match your filters" />;
}
