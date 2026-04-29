"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/stores/auth-store";
import { useAuthModal } from "@/stores/auth-modal-store";
import type { Review } from "@/types";

interface ReviewFormProps {
  movieId?: number;
  seriesId?: number;
  queryKey: unknown[];
  onSuccess?: () => void;
}

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          className="transition-transform hover:scale-110"
        >
          <Star
            size={24}
            className={`transition-colors ${
              n <= (hovered || value) ? "fill-accent text-accent" : "text-border"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export function ReviewForm({ movieId, seriesId, queryKey, onSuccess }: ReviewFormProps) {
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [spoiler, setSpoiler] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (data: Omit<Review, "id" | "userId" | "user" | "status" | "createdAt" | "updatedAt" | "_count">) =>
      api.post<Review>("/reviews", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      setRating(0);
      setTitle("");
      setText("");
      setSpoiler(false);
      setError(null);
      onSuccess?.();
    },
    onError: (err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to submit review");
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="rounded-xl bg-bg-secondary border border-border p-5 text-center">
        <p className="text-text-secondary text-sm">
          <button
            type="button"
            onClick={() =>
              useAuthModal.getState().openAuthModal({
                message: "Sign in to share your review.",
              })
            }
            className="text-accent hover:text-accent-hover font-medium"
          >
            Sign in
          </button>{" "}
          to write a review.
        </p>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) { setError("Please select a rating"); return; }
    if (!text.trim()) { setError("Review text is required"); return; }
    mutation.mutate({ rating, title: title.trim() || undefined, text: text.trim(), spoiler, movieId: movieId ?? null, seriesId: seriesId ?? null } as Parameters<typeof mutation.mutate>[0]);
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl bg-bg-secondary border border-border p-5 flex flex-col gap-4">
      <h3 className="font-semibold text-text-primary">Write a Review</h3>

      {error && (
        <div className="rounded-lg bg-error/10 border border-error/20 px-4 py-3 text-sm text-error">{error}</div>
      )}

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-text-secondary">Your Rating</label>
        <StarPicker value={rating} onChange={setRating} />
      </div>

      <Input
        placeholder="Review title (optional)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <Textarea
        placeholder="Share your thoughts..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
      />

      <div className="flex items-center gap-2">
        <input
          id="spoiler"
          type="checkbox"
          checked={spoiler}
          onChange={(e) => setSpoiler(e.target.checked)}
          className="h-4 w-4 accent-accent rounded"
        />
        <label htmlFor="spoiler" className="text-sm text-text-secondary cursor-pointer">
          This review contains spoilers
        </label>
      </div>

      <Button type="submit" loading={mutation.isPending} className="w-fit">
        Submit Review
      </Button>
    </form>
  );
}
