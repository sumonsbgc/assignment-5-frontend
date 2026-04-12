"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  max?: number;
  size?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

export function StarRating({
  rating,
  max = 10,
  size = 16,
  interactive = false,
  onChange,
  className,
}: StarRatingProps) {
  // Display as 5 stars (each star = 2 points out of 10)
  const displayStars = 5;
  const filled = Math.round((rating / max) * displayStars);

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {Array.from({ length: displayStars }, (_, i) => (
        <button
          key={i}
          type={interactive ? "button" : undefined}
          onClick={interactive && onChange ? () => onChange(((i + 1) / displayStars) * max) : undefined}
          className={cn(
            interactive && "cursor-pointer hover:scale-110 transition-transform",
            !interactive && "cursor-default"
          )}
          aria-label={interactive ? `Rate ${i + 1} out of ${displayStars} stars` : undefined}
        >
          <Star
            size={size}
            className={cn(
              i < filled ? "fill-accent text-accent" : "fill-none text-text-muted"
            )}
          />
        </button>
      ))}
      <span className="ml-1 text-sm text-text-secondary">{rating.toFixed(1)}</span>
    </div>
  );
}
