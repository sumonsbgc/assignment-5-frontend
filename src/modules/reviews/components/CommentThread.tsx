"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import { getInitials, formatDate } from "@/lib/utils";
import type { Comment } from "@/types";

interface CommentThreadProps {
  reviewId: number;
}

function CommentItem({ comment, reviewId, depth = 0 }: { comment: Comment; reviewId: number; depth?: number }) {
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState("");
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  const replyMutation = useMutation({
    mutationFn: (replyText: string) =>
      api.post(`/reviews/${reviewId}/comments`, { text: replyText, parentId: comment.id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", reviewId] });
      setText("");
      setReplying(false);
    },
  });

  return (
    <div className={depth > 0 ? "ml-6 border-l border-border pl-4" : ""}>
      <div className="flex gap-2.5 py-3">
        <div className="h-7 w-7 rounded-full bg-accent/20 flex items-center justify-center text-accent font-semibold text-xs shrink-0">
          {getInitials(comment.user.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium text-text-primary">{comment.user.name}</span>
            <span className="text-xs text-text-muted">{formatDate(comment.createdAt)}</span>
          </div>
          <p className="text-sm text-text-secondary mt-0.5">{comment.text}</p>
          {isAuthenticated && depth === 0 && (
            <button
              onClick={() => setReplying((v) => !v)}
              className="text-xs text-text-muted hover:text-accent mt-1 transition-colors"
            >
              Reply
            </button>
          )}
        </div>
      </div>

      {replying && (
        <div className="flex gap-2 mb-2 ml-9">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a reply..."
            className="flex-1 bg-bg border border-border rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-bg"
          />
          <Button
            size="sm"
            onClick={() => text.trim() && replyMutation.mutate(text.trim())}
            loading={replyMutation.isPending}
            disabled={!text.trim()}
          >
            <Send size={14} />
          </Button>
        </div>
      )}

      {comment.children?.map((child) => (
        <CommentItem key={child.id} comment={child} reviewId={reviewId} depth={depth + 1} />
      ))}
    </div>
  );
}

export function CommentThread({ reviewId }: CommentThreadProps) {
  const [text, setText] = useState("");
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: comments, isLoading } = useQuery({
    queryKey: ["comments", reviewId],
    queryFn: () => api.get<Comment[]>(`/reviews/${reviewId}/comments`),
  });

  const addComment = useMutation({
    mutationFn: (commentText: string) =>
      api.post(`/reviews/${reviewId}/comments`, { text: commentText }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", reviewId] });
      setText("");
    },
  });

  return (
    <div className="border-t border-border pt-4">
      {isLoading && (
        <div className="flex flex-col gap-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-12 rounded-lg bg-bg animate-pulse" />
          ))}
        </div>
      )}

      {comments?.map((c) => (
        <CommentItem key={c.id} comment={c} reviewId={reviewId} />
      ))}

      {!comments?.length && !isLoading && (
        <p className="text-sm text-text-muted py-2">No comments yet.</p>
      )}

      {isAuthenticated && (
        <div className="flex gap-2 mt-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a comment..."
            onKeyDown={(e) => e.key === "Enter" && text.trim() && addComment.mutate(text.trim())}
            className="flex-1 bg-bg border border-border rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-bg"
          />
          <Button
            size="sm"
            onClick={() => text.trim() && addComment.mutate(text.trim())}
            loading={addComment.isPending}
            disabled={!text.trim()}
          >
            <Send size={14} />
          </Button>
        </div>
      )}
    </div>
  );
}
