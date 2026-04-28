"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/Api";
import type { Review, PaginatedResponse } from "@/types";

export function useMovieReviews(movieId: number, enabled = true) {
  return useQuery({
    queryKey: ["reviews", "movie", movieId],
    queryFn: () => api.get<PaginatedResponse<Review>>(`/movies/${movieId}/reviews`),
    enabled: enabled && !!movieId,
  });
}

export function useSeriesReviews(seriesId: number, enabled = true) {
  return useQuery({
    queryKey: ["reviews", "series", seriesId],
    queryFn: () => api.get<PaginatedResponse<Review>>(`/series/${seriesId}/reviews`),
    enabled: enabled && !!seriesId,
  });
}
