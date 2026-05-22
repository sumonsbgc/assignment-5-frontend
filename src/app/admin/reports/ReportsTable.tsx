"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { TableRowSkeleton } from "@/modules/shared/components/skeletons/TableRowSkeleton";

interface AdminReport {
  id: number;
  reason: string;
  status: "OPEN" | "REVIEWED" | "RESOLVED" | "DISMISSED";
  createdAt: string;
  user: { id: number; name: string };
  review?: { id: number; text: string } | null;
  comment?: { id: number; text: string } | null;
}

const statusFilter = ["OPEN", "REVIEWED", "RESOLVED", "DISMISSED"] as const;

const statusVariants: Record<string, "default" | "warning" | "success" | "error"> = {
  OPEN: "warning",
  REVIEWED: "default",
  RESOLVED: "success",
  DISMISSED: "error",
};

export function ReportsTable() {
  const [status, setStatus] = useState<"OPEN" | "REVIEWED" | "RESOLVED" | "DISMISSED">("OPEN");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "reports", status],
    queryFn: () => api.get<{ data: AdminReport[] }>(`/admin/reports?status=${status}`),
  });

  const resolve = useMutation({
    mutationFn: ({ id, newStatus }: { id: number; newStatus: "RESOLVED" | "DISMISSED" }) =>
      api.patch(`/admin/reports/${id}`, { status: newStatus }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "reports"] }),
  });

  return (
    <div className="flex flex-col gap-4">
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

      <div className="rounded-xl bg-bg-secondary border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg-tertiary/50">
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Reporter</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Type</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Reason</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Content</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Status</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Date</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading && Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={7} />)}
            {!isLoading && data?.data.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-text-muted">
                  No {status.toLowerCase()} reports
                </td>
              </tr>
            )}
            {data?.data.map((report) => (
              <tr key={report.id} className="hover:bg-bg-tertiary/30 transition-colors">
                <td className="px-4 py-3 text-text-primary">{report.user.name}</td>
                <td className="px-4 py-3">
                  <Badge>{report.review ? "Review" : "Comment"}</Badge>
                </td>
                <td className="px-4 py-3 text-text-secondary">{report.reason}</td>
                <td className="px-4 py-3 max-w-xs">
                  <p className="text-text-secondary line-clamp-2 text-xs">
                    {report.review?.text ?? report.comment?.text ?? "—"}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={statusVariants[report.status] ?? "default"}>{report.status}</Badge>
                </td>
                <td className="px-4 py-3 text-text-muted whitespace-nowrap">{formatDate(report.createdAt)}</td>
                <td className="px-4 py-3">
                  {status === "OPEN" && (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => resolve.mutate({ id: report.id, newStatus: "RESOLVED" })}
                        loading={resolve.isPending}
                        className="text-success hover:bg-success/10"
                      >
                        <CheckCircle size={14} />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => resolve.mutate({ id: report.id, newStatus: "DISMISSED" })}
                        loading={resolve.isPending}
                        className="text-text-muted hover:bg-bg-tertiary"
                      >
                        <XCircle size={14} />
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
