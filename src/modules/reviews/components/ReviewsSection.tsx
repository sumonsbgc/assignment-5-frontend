"use client";

import { useMovieReviews, useSeriesReviews } from "@/hooks/queries/useReviews";
import { ReviewCard } from "./ReviewCard";
import { ReviewForm } from "./ReviewForm";
import { ReviewSkeleton } from "@/modules/shared/components/skeletons/ReviewSkeleton";

interface ReviewsSectionProps {
  movieId?: number;
  seriesId?: number;
}

export function ReviewsSection({ movieId, seriesId }: ReviewsSectionProps) {
  const queryKey = movieId
    ? ["reviews", "movie", movieId]
    : ["reviews", "series", seriesId!];

  const movieQuery = useMovieReviews(movieId!, !!movieId);
  const seriesQuery = useSeriesReviews(seriesId!, !!seriesId);
  const { data, isLoading } = movieId ? movieQuery : seriesQuery;

  return (
    <div className="flex flex-col gap-6">
      <ReviewForm movieId={movieId} seriesId={seriesId} queryKey={queryKey} />

      {isLoading && (
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map((i) => <ReviewSkeleton key={i} />)}
        </div>
      )}

      {data?.data.length === 0 && !isLoading && (
        <p className="text-text-muted text-sm py-4">No reviews yet. Be the first to review!</p>
      )}

      <div className="flex flex-col gap-4">
        {data?.data.map((review) => (
          <ReviewCard key={review.id} review={review} queryKey={queryKey} />
        ))}
      </div>
    </div>
  );
}
