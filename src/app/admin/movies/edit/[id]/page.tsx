"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import { MovieForm } from "@/modules/admin/components/MovieForm";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { Movie } from "@/types";

export default function AdminEditMoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data: movie, isLoading, error } = useQuery<Movie>({
    queryKey: ["admin", "movie", id],
    queryFn: () => api.get<Movie>(`/movies/by-id/${id}`),
  });

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <Link
        href="/admin/movies"
        className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors w-fit"
      >
        <ArrowLeft size={14} />
        Back to movies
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
          <p className="text-text-primary font-medium">Couldn&apos;t load this movie</p>
          <p className="text-sm text-text-muted">
            {error instanceof Error ? error.message : "Unknown error"}
          </p>
          <Button variant="outline" asChild>
            <Link href="/admin/movies">Back to movies</Link>
          </Button>
        </div>
      )}

      {movie && (
        <>
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Edit movie</h1>
            <p className="text-sm text-text-secondary mt-1">
              Updating <span className="text-text-primary">{movie.title}</span>
            </p>
          </div>
          <MovieForm movie={movie} />
        </>
      )}
    </div>
  );
}
