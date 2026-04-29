"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ThumbsUp, MessageSquare, ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import { StarRating } from "@/components/ui/star-rating";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import { getInitials, formatDate } from "@/lib/utils";
import type { Review } from "@/types";
import { CommentThread } from "./CommentThread";

interface ReviewCardProps {
  review: Review;
  queryKey: unknown[];
}

export function ReviewCard({ review, queryKey }: ReviewCardProps) {
  const [showSpoiler, setShowSpoiler] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  const likeMutation = useMutation({
    mutationFn: () => api.post<{ liked: boolean }>(`/reviews/${review.id}/like`),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (old: { data: Review[] } | undefined) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((r) =>
            r.id === review.id
              ? {
                  ...r,
                  _count: {
                    ...r._count,
                    likes: (r._count?.likes ?? 0) + 1,
                    comments: r._count?.comments ?? 0,
                  },
                }
              : r
          ),
        };
      });
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(queryKey, ctx.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  const likeCount = review._count?.likes ?? 0;
  const commentCount = review._count?.comments ?? 0;

  return (
    <div className="rounded-xl bg-bg-secondary border border-border p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-accent/20 flex items-center justify-center text-accent font-semibold text-sm shrink-0">
            {getInitials(review.user.name)}
          </div>
          <div>
            <p className="font-semibold text-text-primary text-sm">{review.user.name}</p>
            <p className="text-xs text-text-muted">{formatDate(review.createdAt)}</p>
          </div>
        </div>
        <StarRating rating={review.rating} size={14} />
      </div>

      {/* Title */}
      {review.title && (
        <h4 className="font-semibold text-text-primary">{review.title}</h4>
      )}

      {/* Body */}
      {review.spoiler && !showSpoiler ? (
        <button
          onClick={() => setShowSpoiler(true)}
          className="flex items-center gap-2 text-sm text-warning bg-warning/10 border border-warning/20 rounded-lg px-4 py-3 w-fit"
        >
          <AlertTriangle size={14} />
          Spoiler — click to reveal
        </button>
      ) : (
        <p className="text-text-secondary text-sm leading-relaxed">{review.text}</p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 pt-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => isAuthenticated && likeMutation.mutate()}
          disabled={!isAuthenticated}
          className="gap-1.5 text-text-muted hover:text-text-primary"
        >
          <ThumbsUp size={14} />
          <span>{likeCount}</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowComments((v) => !v)}
          className="gap-1.5 text-text-muted hover:text-text-primary"
        >
          <MessageSquare size={14} />
          <span>{commentCount}</span>
          {showComments ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </Button>
      </div>

      {/* Comments */}
      {showComments && (
        <CommentThread reviewId={review.id} />
      )}
    </div>
  );
}
