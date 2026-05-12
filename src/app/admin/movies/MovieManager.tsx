"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api/Api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { TableRowSkeleton } from "@/modules/shared/components/skeletons/TableRowSkeleton";
import type { Movie } from "@/types";

const statusVariants: Record<string, "default" | "success" | "error"> = {
	DRAFT: "default",
	PUBLISHED: "success",
	ARCHIVED: "error",
};

export function MovieManager() {
	const [search, setSearch] = useState("");
	const queryClient = useQueryClient();

	const { data, isLoading } = useQuery({
		queryKey: ["admin", "movies", search],
		queryFn: () =>
			api.get<{ data: Movie[] }>(
				`/movies?limit=50${search ? `&search=${encodeURIComponent(search)}` : ""}&status=DRAFT,PUBLISHED,ARCHIVED`,
			),
	});

	const deleteMutation = useMutation({
		mutationFn: (id: number) => api.delete(`/movies/${id}`),
		onSuccess: () => {
			toast.success("Movie deleted");
			queryClient.invalidateQueries({ queryKey: ["admin", "movies"] });
		},
		onError: (err: Error) => toast.error(err.message ?? "Couldn't delete movie"),
	});

	const toggleStatus = useMutation({
		mutationFn: ({ id, status }: { id: number; status: string }) =>
			api.patch(`/movies/${id}`, { status }),
		onSuccess: (_d, vars) => {
			toast.success(`Movie ${vars.status === "PUBLISHED" ? "published" : "unpublished"}`);
			queryClient.invalidateQueries({ queryKey: ["admin", "movies"] });
		},
		onError: (err: Error) => toast.error(err.message ?? "Couldn't update status"),
	});

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center justify-between gap-3">
				<Input
					placeholder="Search movies..."
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					className="max-w-xs"
				/>
				<Button asChild>
					<Link href="/admin/movies/new">
						<Plus size={16} />
						Add Movie
					</Link>
				</Button>
			</div>

			<div className="rounded-xl bg-bg-secondary border border-border overflow-hidden">
				<table className="w-full text-sm">
					<thead>
						<tr className="border-b border-border bg-bg-tertiary/50">
							<th className="text-left px-4 py-3 text-text-secondary font-medium">
								Title
							</th>
							<th className="text-left px-4 py-3 text-text-secondary font-medium hidden md:table-cell">
								Year
							</th>
							<th className="text-left px-4 py-3 text-text-secondary font-medium hidden lg:table-cell">
								Director
							</th>
							<th className="text-left px-4 py-3 text-text-secondary font-medium">
								Status
							</th>
							<th className="text-left px-4 py-3 text-text-secondary font-medium hidden md:table-cell">
								Rating
							</th>
							<th className="text-left px-4 py-3 text-text-secondary font-medium">
								Actions
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-border">
						{isLoading &&
							Array.from({ length: 8 }).map((_, i) => (
								<TableRowSkeleton key={i} cols={6} />
							))}
						{!isLoading && data?.data.length === 0 && (
							<tr>
								<td
									colSpan={6}
									className="px-4 py-8 text-center text-text-muted"
								>
									No movies found
								</td>
							</tr>
						)}
						{data?.data.map((movie) => (
							<tr
								key={movie.id}
								className="hover:bg-bg-tertiary/30 transition-colors"
							>
								<td className="px-4 py-3">
									<p className="font-medium text-text-primary">{movie.title}</p>
									{movie.isPremium && (
										<Badge variant="accent" className="text-xs mt-0.5">
											Premium
										</Badge>
									)}
								</td>
								<td className="px-4 py-3 text-text-secondary hidden md:table-cell">
									{movie.year}
								</td>
								<td className="px-4 py-3 text-text-secondary hidden lg:table-cell">
									{movie.director}
								</td>
								<td className="px-4 py-3">
									<Badge variant={statusVariants[movie.status] ?? "default"}>
										{movie.status}
									</Badge>
								</td>
								<td className="px-4 py-3 text-text-secondary hidden md:table-cell">
									{movie.averageRating.toFixed(1)}
								</td>
								<td className="px-4 py-3">
									<div className="flex gap-1">
										<Button
											size="sm"
											variant="ghost"
											onClick={() =>
												toggleStatus.mutate({
													id: movie.id,
													status:
														movie.status === "PUBLISHED"
															? "DRAFT"
															: "PUBLISHED",
												})
											}
											title={
												movie.status === "PUBLISHED" ? "Unpublish" : "Publish"
											}
										>
											{movie.status === "PUBLISHED" ? (
												<EyeOff size={14} />
											) : (
												<Eye size={14} />
											)}
										</Button>
										<Button size="sm" variant="ghost" asChild>
											<Link href={`/admin/movies/edit/${movie.id}`} title="Edit">
												<Pencil size={14} />
											</Link>
										</Button>
										<Button
											size="sm"
											variant="ghost"
											className="text-error hover:bg-error/10"
											onClick={() =>
												confirm("Delete this movie?") &&
												deleteMutation.mutate(movie.id)
											}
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
