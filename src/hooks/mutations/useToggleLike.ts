"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useToggleLike(reviewId: number, queryKey: unknown[]) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<{ liked: boolean }>(`/reviews/${reviewId}/like`),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}
