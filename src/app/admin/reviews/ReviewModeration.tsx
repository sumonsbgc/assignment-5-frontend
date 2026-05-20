"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import { formatDate } from "@/lib/utils";
import { TableRowSkeleton } from "@/modules/shared/components/skeletons/TableRowSkeleton";

interface AdminReview {
  id: number;
  rating: number;
  title?: string | null;
  text: string;
  spoiler: boolean;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  user: { id: number; name: string; email: string };
  movie?: { id: number; title: string; slug: string } | null;
  series?: { id: number; title: string; slug: string } | null;
}

const statusFilter = ["PENDING", "APPROVED", "REJECTED"] as const;

export function ReviewModeration() {
  const [status, setStatus] = useState<"PENDING" | "APPROVED" | "REJECTED">("PENDING");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "reviews", status],
    queryFn: () => api.get<{ data: AdminReview[] }>(`/admin/reviews?status=${status}`),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, newStatus }: { id: number; newStatus: "APPROVED" | "REJECTED" }) =>
      api.patch(`/admin/reviews/${id}/status`, { status: newStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "reviews"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });

  return (
    <div className="flex flex-col gap-4">
      {/* Status filter */}
      <div className="flex gap-2">
        {statusFilter.map((s) => (
          <Button
            key={s}
            variant={status === s ? "primary" : "secondary"}
            size="sm"
            onClick={() => setStatus(s)}
          >
            {s}
          </Button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl bg-bg-secondary border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg-tertiary/50">
              <th className="text-left px-4 py-3 text-text-secondary font-medium">User</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Content</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Rating</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium hidden lg:table-cell">Review</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Date</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading && Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)}
            {!isLoading && data?.data.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-text-muted">
                  No {status.toLowerCase()} reviews
                </td>
              </tr>
            )}
            {data?.data.map((review) => (
              <tr key={review.id} className="hover:bg-bg-tertiary/30 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-text-primary">{review.user.name}</p>
                  <p className="text-text-muted text-xs">{review.user.email}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-text-primary">{review.movie?.title ?? review.series?.title ?? "—"}</p>
                  <Badge variant={review.movie ? "default" : "outline"} className="text-xs mt-0.5">
                    {review.movie ? "Movie" : "Series"}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <StarRating rating={review.rating} size={12} />
                </td>
                <td className="px-4 py-3 hidden lg:table-cell max-w-xs">
                  {review.spoiler && (
                    <span className="inline-flex items-center gap-1 text-xs text-warning mb-1">
                      <AlertCircle size={10} /> Spoiler
                    </span>
                  )}
                  <p className="text-text-secondary line-clamp-2">{review.text}</p>
                </td>
                <td className="px-4 py-3 text-text-muted whitespace-nowrap">{formatDate(review.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {status !== "APPROVED" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => updateStatus.mutate({ id: review.id, newStatus: "APPROVED" })}
                        loading={updateStatus.isPending}
                        className="text-success hover:bg-success/10"
                      >
                        <CheckCircle size={14} />
                      </Button>
                    )}
                    {status !== "REJECTED" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => updateStatus.mutate({ id: review.id, newStatus: "REJECTED" })}
                        loading={updateStatus.isPending}
                        className="text-error hover:bg-error/10"
                      >
                        <XCircle size={14} />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
