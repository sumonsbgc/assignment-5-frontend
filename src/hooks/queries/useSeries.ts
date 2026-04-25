"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Series, PaginatedResponse } from "@/types";
import type { SeriesFilters } from "@/services/series.service";

export function useSeriesList(filters: Omit<SeriesFilters, "cursor"> = {}) {
  return useInfiniteQuery({
    queryKey: ["series", filters],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set("cursor", pageParam as string);
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined) params.set(k, String(v));
      });
      return api.get<PaginatedResponse<Series>>(`/series?${params.toString()}`);
    },
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
  });
}

export function useSeriesDetail(slug: string) {
  return useQuery({
    queryKey: ["series", slug],
    queryFn: () => api.get<Series>(`/series/${slug}`),
    enabled: !!slug,
  });
}
