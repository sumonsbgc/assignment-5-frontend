import { MovieCard } from "./MovieCard";
import type { Movie } from "@/types";

interface MovieGridProps {
  movies: Movie[];
  emptyMessage?: string;
}

export function MovieGrid({ movies, emptyMessage = "No movies found" }: MovieGridProps) {
  if (movies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-text-muted">
        <p className="text-lg">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}
