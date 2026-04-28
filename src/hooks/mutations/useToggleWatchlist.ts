"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";

export function useAddToWatchlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { movieId?: number; seriesId?: number }) =>
      api.post("/watchlist", data),
    onSuccess: () => toast.success("Added to watchlist"),
    onError: (err: Error) => toast.error(err.message ?? "Couldn't update watchlist"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["watchlist"] }),
  });
}

export function useRemoveFromWatchlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/watchlist/${id}`),
    onSuccess: () => toast.success("Removed from watchlist"),
    onError: (err: Error) => toast.error(err.message ?? "Couldn't update watchlist"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["watchlist"] }),
  });
}
