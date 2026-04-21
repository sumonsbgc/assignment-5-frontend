import { api } from "@/lib/api/Api";
import type { Movie, PaginatedResponse } from "@/types";

export interface MovieFilters {
  cursor?: string;
  limit?: number;
  sort?: "rating" | "year" | "title" | "createdAt";
  order?: "asc" | "desc";
  genre?: string;
  yearMin?: number;
  yearMax?: number;
  ratingMin?: number;
  search?: string;
  isPremium?: boolean;
}

// api lib's `params` only accepts defined primitives — strip undefined first.
function toParams(filters: Record<string, unknown>): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(filters)) {
    if (v !== undefined && v !== null) out[k] = v as string | number | boolean;
  }
  return out;
}

export async function getMovies(filters: MovieFilters = {}): Promise<PaginatedResponse<Movie>> {
  return api.get<PaginatedResponse<Movie>>("/movies", {
    params: toParams(filters as Record<string, unknown>),
    next: { revalidate: 60 },
  });
}

export async function getMovieBySlug(slug: string): Promise<Movie> {
  return api.get<Movie>(`/movies/${slug}`, { next: { revalidate: 30 } });
}
