"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/Api";
import type { Movie, Genre } from "@/types";

interface MovieFormProps {
  movie?: Movie | null;
}

/**
 * Full-page movie create/edit form. Replaces the old MovieFormModal.
 * Pages decide the redirect destination after success (typically back
 * to /admin/movies).
 */
export function MovieForm({ movie }: MovieFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = !!movie;

  const [form, setForm] = useState({
    title: movie?.title ?? "",
    description: movie?.description ?? "",
    year: String(movie?.year ?? new Date().getFullYear()),
    director: movie?.director ?? "",
    cast: movie?.cast.join(", ") ?? "",
    duration: String(movie?.duration ?? ""),
    price: String(movie?.price ?? "0"),
    posterUrl: movie?.posterUrl ?? "",
    backdropUrl: movie?.backdropUrl ?? "",
    trailerUrl: movie?.trailerUrl ?? "",
    isPremium: movie?.isPremium ?? false,
    status: movie?.status ?? "DRAFT",
    genreIds: movie?.genres.map((g) => g.id) ?? [],
  });
  const [error, setError] = useState<string | null>(null);

  const { data: genresData } = useQuery({
    queryKey: ["genres"],
    queryFn: () => api.get<Genre[]>("/genres"),
  });

  const mutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      isEdit
        ? api.patch(`/movies/${movie!.id}`, data)
        : api.post("/movies", data),
    onSuccess: () => {
      toast.success(isEdit ? "Movie updated" : "Movie created");
      queryClient.invalidateQueries({ queryKey: ["admin", "movies"] });
      router.push("/admin/movies");
      router.refresh();
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to save movie";
      setError(msg);
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    mutation.mutate({
      title: form.title,
      description: form.description || undefined,
      year: parseInt(form.year),
      director: form.director,
      cast: form.cast
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      duration: parseInt(form.duration),
      price: parseFloat(form.price),
      isPremium: form.isPremium,
      status: form.status,
      posterUrl: form.posterUrl,
      backdropUrl: form.backdropUrl || undefined,
      trailerUrl: form.trailerUrl || undefined,
      genreIds: form.genreIds,
    });
  };

  const toggleGenre = (id: number) => {
    setForm((f) => ({
      ...f,
      genreIds: f.genreIds.includes(id)
        ? f.genreIds.filter((g) => g !== id)
        : [...f.genreIds, id],
    }));
  };

  const set =
    (field: string) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error && (
        <div className="rounded-lg bg-error/10 border border-error/20 px-4 py-3 text-sm text-error">
          {error}
        </div>
      )}

      <section className="rounded-xl bg-bg-secondary border border-border p-5 flex flex-col gap-4">
        <h2 className="font-semibold text-text-primary">Basic info</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input
            label="Title *"
            value={form.title}
            onChange={set("title")}
            required
            className="md:col-span-2"
          />
          <Input
            label="Director *"
            value={form.director}
            onChange={set("director")}
            required
          />
          <Input
            label="Year *"
            type="number"
            value={form.year}
            onChange={set("year")}
            required
          />
          <Input
            label="Duration (min) *"
            type="number"
            value={form.duration}
            onChange={set("duration")}
            required
          />
          <Input
            label="Price (USD)"
            type="number"
            step="0.01"
            value={form.price}
            onChange={set("price")}
          />
        </div>
        <Textarea
          label="Description"
          value={form.description}
          onChange={set("description")}
          rows={3}
        />
        <Input
          label="Cast (comma separated)"
          value={form.cast}
          onChange={set("cast")}
          placeholder="Actor 1, Actor 2"
        />
      </section>

      <section className="rounded-xl bg-bg-secondary border border-border p-5 flex flex-col gap-4">
        <h2 className="font-semibold text-text-primary">Media</h2>
        <Input
          label="Poster URL *"
          value={form.posterUrl}
          onChange={set("posterUrl")}
          placeholder="https://…"
          required
        />
        <Input
          label="Backdrop URL"
          value={form.backdropUrl}
          onChange={set("backdropUrl")}
          placeholder="https://… (optional)"
        />
        <Input
          label="Trailer URL"
          value={form.trailerUrl}
          onChange={set("trailerUrl")}
          placeholder="https://… (optional)"
        />
        <p className="text-xs text-text-muted">
          Tip: to attach the actual playable video file, save the movie first,
          then go to <strong>Upload Video</strong> and pick this movie.
        </p>
      </section>

      <section className="rounded-xl bg-bg-secondary border border-border p-5 flex flex-col gap-4">
        <h2 className="font-semibold text-text-primary">Publishing</h2>
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPremium}
              onChange={(e) =>
                setForm((f) => ({ ...f, isPremium: e.target.checked }))
              }
              className="h-4 w-4 accent-accent"
            />
            <span className="text-sm text-text-secondary">
              Premium (requires subscription or purchase)
            </span>
          </label>
          <div className="flex items-center gap-2">
            <label className="text-sm text-text-secondary">Status</label>
            <select
              value={form.status}
              onChange={set("status")}
              className="bg-bg border border-border rounded-lg px-3 py-1.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>

        {genresData && genresData.length > 0 && (
          <div>
            <p className="text-sm font-medium text-text-secondary mb-2">Genres</p>
            <div className="flex flex-wrap gap-2">
              {genresData.map((genre: Genre) => (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => toggleGenre(genre.id)}
                  className={
                    form.genreIds.includes(genre.id)
                      ? "px-3 py-1 rounded-full text-sm border bg-accent text-bg border-accent"
                      : "px-3 py-1 rounded-full text-sm border bg-transparent text-text-secondary border-border hover:border-accent/50"
                  }
                >
                  {genre.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="flex flex-wrap gap-3 justify-end pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push("/admin/movies")}
        >
          Cancel
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          {isEdit ? "Save changes" : "Create movie"}
        </Button>
      </div>
    </form>
  );
}
