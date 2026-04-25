import { api } from "@/lib/api/Api";
import type { Series, PaginatedResponse } from "@/types";

export interface SeriesFilters {
  cursor?: string;
  limit?: number;
  sort?: "rating" | "startYear" | "title" | "createdAt";
  order?: "asc" | "desc";
  genre?: string;
  search?: string;
  isPremium?: boolean;
}

function toParams(filters: Record<string, unknown>): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(filters)) {
    if (v !== undefined && v !== null) out[k] = v as string | number | boolean;
  }
  return out;
}

export async function getSeriesList(
  filters: SeriesFilters = {},
): Promise<PaginatedResponse<Series>> {
  return api.get<PaginatedResponse<Series>>("/series", {
    params: toParams(filters as Record<string, unknown>),
    next: { revalidate: 60 },
  });
}

export async function getSeriesBySlug(slug: string): Promise<Series> {
  return api.get<Series>(`/series/${slug}`, { next: { revalidate: 30 } });
}
