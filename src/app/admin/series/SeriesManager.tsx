"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { TableRowSkeleton } from "@/modules/shared/components/skeletons/TableRowSkeleton";
import type { Series } from "@/types";

const statusVariants: Record<string, "default" | "success" | "error"> = {
  DRAFT: "default",
  PUBLISHED: "success",
  ARCHIVED: "error",
};

export function SeriesManager() {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "series", search],
    queryFn: () =>
      api.get<{ data: Series[] }>(
        `/series?limit=50${search ? `&search=${encodeURIComponent(search)}` : ""}`
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/series/${id}`),
    onSuccess: () => {
      toast.success("Series deleted");
      queryClient.invalidateQueries({ queryKey: ["admin", "series"] });
    },
    onError: (err: Error) => toast.error(err.message ?? "Couldn't delete series"),
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.patch(`/series/${id}`, { status }),
    onSuccess: (_d, vars) => {
      toast.success(`Series ${vars.status === "PUBLISHED" ? "published" : "unpublished"}`);
      queryClient.invalidateQueries({ queryKey: ["admin", "series"] });
    },
    onError: (err: Error) => toast.error(err.message ?? "Couldn't update status"),
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <Input
          placeholder="Search series..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Button asChild>
          <Link href="/admin/series/new">
            <Plus size={16} />
            Add Series
          </Link>
        </Button>
      </div>

      <div className="rounded-xl bg-bg-secondary border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg-tertiary/50">
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Title</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium hidden md:table-cell">Years</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium hidden lg:table-cell">Creator</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Status</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium hidden md:table-cell">Rating</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading && Array.from({ length: 8 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)}
            {!isLoading && data?.data.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-text-muted">No series found</td></tr>
            )}
            {data?.data.map((s) => (
              <tr key={s.id} className="hover:bg-bg-tertiary/30 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-text-primary">{s.title}</p>
                  {s.isPremium && <Badge variant="accent" className="text-xs mt-0.5">Premium</Badge>}
                </td>
                <td className="px-4 py-3 text-text-secondary hidden md:table-cell">
                  {s.startYear}{s.endYear ? `–${s.endYear}` : "–"}
                </td>
                <td className="px-4 py-3 text-text-secondary hidden lg:table-cell">{s.creator}</td>
                <td className="px-4 py-3">
                  <Badge variant={statusVariants[s.status] ?? "default"}>{s.status}</Badge>
                </td>
                <td className="px-4 py-3 text-text-secondary hidden md:table-cell">{s.averageRating.toFixed(1)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleStatus.mutate({
                        id: s.id,
                        status: s.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
                      })}
                      title={s.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                    >
                      {s.status === "PUBLISHED" ? <EyeOff size={14} /> : <Eye size={14} />}
                    </Button>
                    <Button size="sm" variant="ghost" asChild>
                      <Link href={`/admin/series/edit/${s.id}`} title="Edit">
                        <Pencil size={14} />
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-error hover:bg-error/10"
                      onClick={() => confirm("Delete this series?") && deleteMutation.mutate(s.id)}
                      loading={deleteMutation.isPending}
                    >
                      <Trash2 size={14} />
                    </Button>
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
