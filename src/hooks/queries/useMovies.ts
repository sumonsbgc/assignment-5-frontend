"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Movie, PaginatedResponse } from "@/types";
import type { MovieFilters } from "@/services/movies.service";

export function useMovies(filters: Omit<MovieFilters, "cursor"> = {}) {
  return useInfiniteQuery({
    queryKey: ["movies", filters],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set("cursor", pageParam as string);
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined) params.set(k, String(v));
      });
      return api.get<PaginatedResponse<Movie>>(`/movies?${params.toString()}`);
    },
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
  });
}

export function useMovie(slug: string) {
  return useQuery({
    queryKey: ["movie", slug],
    queryFn: () => api.get<Movie>(`/movies/${slug}`),
    enabled: !!slug,
  });
}
