"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { WatchlistItem } from "@/types";

export function useWatchlist(enabled = true) {
  return useQuery({
    queryKey: ["watchlist"],
    queryFn: () => api.get<{ data: WatchlistItem[] }>("/watchlist"),
    enabled,
  });
}
