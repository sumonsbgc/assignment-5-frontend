"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import { SeriesForm } from "@/modules/admin/components/SeriesForm";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { Series } from "@/types";

export default function AdminEditSeriesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data: series, isLoading, error } = useQuery<Series>({
    queryKey: ["admin", "series", id],
    queryFn: () => api.get<Series>(`/series/by-id/${id}`),
  });

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <Link
        href="/admin/series"
        className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors w-fit"
      >
        <ArrowLeft size={14} />
        Back to series
      </Link>

      {isLoading && (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-bg-secondary border border-border p-8 flex flex-col items-center gap-3 text-center">
          <AlertCircle size={32} className="text-error" />
          <p className="text-text-primary font-medium">Couldn&apos;t load this series</p>
          <p className="text-sm text-text-muted">
            {error instanceof Error ? error.message : "Unknown error"}
          </p>
          <Button variant="outline" asChild>
            <Link href="/admin/series">Back to series</Link>
          </Button>
        </div>
      )}

      {series && (
        <>
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Edit series</h1>
            <p className="text-sm text-text-secondary mt-1">
              Updating <span className="text-text-primary">{series.title}</span>
            </p>
          </div>
          <SeriesForm series={series} />
        </>
      )}
    </div>
  );
}
