"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search, Film, Tv } from "lucide-react";
import { api } from "@/lib/api/Api";
import { MovieCard } from "@/modules/movies/components/MovieCard";
import { SeriesCard } from "@/modules/series/components/SeriesCard";
import { MovieCardSkeleton } from "@/modules/shared/components/skeletons/MovieCardSkeleton";
import type { Movie, Series, PaginatedResponse } from "@/types";

interface SearchResultsProps {
	initialQuery: string;
}

export function SearchResults({ initialQuery }: SearchResultsProps) {
	const [query, setQuery] = useState(initialQuery);
	const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
	const [tab, setTab] = useState<"movies" | "series">("movies");
	const router = useRouter();
	const searchParams = useSearchParams();
	const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		if (debounceRef.current) clearTimeout(debounceRef.current);
		debounceRef.current = setTimeout(() => {
			setDebouncedQuery(query);
			const params = new URLSearchParams(searchParams.toString());
			if (query) params.set("q", query);
			else params.delete("q");
			router.replace(`/search?${params.toString()}`, { scroll: false });
		}, 400);
		return () => {
			if (debounceRef.current) clearTimeout(debounceRef.current);
		};
	}, [query, router, searchParams]);

	const { data: moviesData, isLoading: moviesLoading } = useQuery({
		queryKey: ["search", "movies", debouncedQuery],
		queryFn: () =>
			api.get<PaginatedResponse<Movie>>(
				`/movies?search=${encodeURIComponent(debouncedQuery)}&limit=12`,
			),
		enabled: !!debouncedQuery,
	});

	const { data: seriesData, isLoading: seriesLoading } = useQuery({
		queryKey: ["search", "series", debouncedQuery],
		queryFn: () =>
			api.get<PaginatedResponse<Series>>(
				`/series?search=${encodeURIComponent(debouncedQuery)}&limit=12`,
			),
		enabled: !!debouncedQuery,
	});

	const movieCount = moviesData?.data?.length ?? 0;
	const seriesCount = seriesData?.data?.length ?? 0;

	return (
		<div className="flex flex-col gap-6">
			{/* Search input */}
			<div className="relative max-w-xl">
				<Search
					size={18}
					className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
				/>
				<input
					type="search"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					placeholder="Search movies, series, directors..."
					autoFocus
					className="w-full pl-10 pr-4 py-3 bg-bg-secondary border border-border rounded-xl text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-bg transition-colors"
				/>
			</div>

			{!debouncedQuery && (
				<p className="text-text-muted text-center py-12">
					Enter a search term to find movies and series.
				</p>
			)}

			{debouncedQuery && (
				<>
					<div className="flex gap-1 border-b border-border">
						<button
							onClick={() => setTab("movies")}
							className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
								tab === "movies"
									? "border-accent text-accent"
									: "border-transparent text-text-secondary hover:text-text-primary"
							}`}
						>
							<Film size={14} />
							Movies {moviesLoading ? "" : `(${movieCount})`}
						</button>
						<button
							onClick={() => setTab("series")}
							className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
								tab === "series"
									? "border-accent text-accent"
									: "border-transparent text-text-secondary hover:text-text-primary"
							}`}
						>
							<Tv size={14} />
							Series {seriesLoading ? "" : `(${seriesCount})`}
						</button>
					</div>

					{/* Results */}
					{tab === "movies" && (
						<>
							{moviesLoading && (
								<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
									{Array.from({ length: 6 }).map((_, i) => (
										<MovieCardSkeleton key={i} />
									))}
								</div>
							)}
							{!moviesLoading && movieCount === 0 && (
								<p className="text-text-muted text-center py-8">
									No movies found for &ldquo;{debouncedQuery}&rdquo;
								</p>
							)}
							{!moviesLoading && movieCount > 0 && (
								<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
									{moviesData!.data.map((movie) => (
										<MovieCard key={movie.id} movie={movie} />
									))}
								</div>
							)}
						</>
					)}

					{tab === "series" && (
						<>
							{seriesLoading && (
								<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
									{Array.from({ length: 6 }).map((_, i) => (
										<MovieCardSkeleton key={i} />
									))}
								</div>
							)}
							{!seriesLoading && seriesCount === 0 && (
								<p className="text-text-muted text-center py-8">
									No series found for &ldquo;{debouncedQuery}&rdquo;
								</p>
							)}
							{!seriesLoading && seriesCount > 0 && (
								<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
									{seriesData!.data.map((s) => (
										<SeriesCard key={s.id} series={s} />
									))}
								</div>
							)}
						</>
					)}
				</>
			)}
		</div>
	);
}
