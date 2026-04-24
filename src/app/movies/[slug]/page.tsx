import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMovieBySlug } from "@/services/movies.service";
import { StarRating } from "@/components/ui/star-rating";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReviewsSection } from "@/modules/reviews/components/ReviewsSection";
import { ReviewSkeleton } from "@/modules/shared/components/skeletons/ReviewSkeleton";
import { WatchlistButton } from "@/modules/shared/components/WatchlistButton";
import { WatchButton } from "@/modules/shared/components/WatchButton";
import { formatDuration, formatCurrency } from "@/lib/utils";
import { Crown, Clock, Calendar, Users } from "lucide-react";
import type { Metadata } from "next";

interface PageProps {
	params: Promise<{ slug: string }>;
}

export async function generateMetadata({
	params,
}: PageProps): Promise<Metadata> {
	const { slug } = await params;
	try {
		const movie = await getMovieBySlug(slug);
		return { title: movie.title, description: movie.description ?? undefined };
	} catch {
		return { title: "Movie not found" };
	}
}

export default async function MovieDetailPage({ params }: PageProps) {
	const { slug } = await params;

	let movie;
	try {
		movie = await getMovieBySlug(slug);
	} catch {
		notFound();
	}

	return (
		<div className="min-h-screen">
			{/* Backdrop */}
			{movie.backdropUrl && (
				<div className="relative h-[50vh] min-h-[400px] overflow-hidden">
					<Image
						src={movie.backdropUrl}
						alt={`${movie.title} backdrop`}
						fill
						className="object-cover"
						priority
					/>
					<div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
				</div>
			)}

			<div className="max-w-7xl mx-auto px-4 py-8">
				<div className="flex flex-col md:flex-row gap-8">
					{/* Poster */}
					<div className="shrink-0">
						<div className="relative w-48 md:w-64 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl">
							<Image
								src={movie.posterUrl}
								alt={movie.title}
								fill
								className="object-cover"
								sizes="(max-width: 768px) 192px, 256px"
								priority
							/>
						</div>
					</div>

					{/* Info */}
					<div className="flex flex-col gap-4 flex-1">
						<div className="flex flex-wrap items-start gap-3">
							<h1 className="text-3xl md:text-4xl font-bold text-text-primary flex-1">
								{movie.title}
							</h1>
							{movie.isPremium && (
								<Badge variant="accent" className="gap-1 shrink-0">
									<Crown size={12} />
									Premium
								</Badge>
							)}
						</div>

						<div className="flex items-center gap-3">
							<StarRating rating={movie.averageRating} size={20} />
							<span className="text-sm text-text-muted">
								({movie.reviewCount} reviews)
							</span>
						</div>

						<div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary">
							<span className="flex items-center gap-1.5">
								<Calendar size={14} />
								{movie.year}
							</span>
							<span className="flex items-center gap-1.5">
								<Clock size={14} />
								{formatDuration(movie.duration)}
							</span>
							<span>Dir. {movie.director}</span>
						</div>

						{movie.cast.length > 0 && (
							<div className="flex items-center gap-2 text-sm text-text-secondary">
								<Users size={14} />
								<span>
									{movie.cast.slice(0, 4).join(", ")}
									{movie.cast.length > 4 ? "…" : ""}
								</span>
							</div>
						)}

						<div className="flex flex-wrap gap-2">
							{movie.genres.map((g) => (
								<Link key={g.id} href={`/movies?genre=${g.slug}`}>
									<Badge>{g.name}</Badge>
								</Link>
							))}
						</div>

						{movie.description && (
							<p className="text-text-secondary leading-relaxed max-w-2xl">
								{movie.description}
							</p>
						)}

						{movie.platforms.length > 0 && (
							<p className="text-sm text-text-muted">
								Available on: {movie.platforms.join(", ")}
							</p>
						)}

						<div className="flex flex-wrap items-center gap-3 mt-2">
							<WatchButton
								href={`/watch/movie/${movie.id}`}
								isPremium={movie.isPremium}
								label={
									movie.isPremium
										? "Watch"
										: movie.price > 0
											? `Watch — ${formatCurrency(movie.price)}`
											: "Watch Free"
								}
							/>
							<WatchlistButton movieId={movie.id} />
							{movie.trailerUrl && (
								<Button variant="ghost" size="lg" asChild>
									<a href={movie.trailerUrl} target="_blank" rel="noreferrer">
										Trailer
									</a>
								</Button>
							)}
						</div>
					</div>
				</div>

				{/* Reviews */}
				<div className="mt-12">
					<h2 className="text-2xl font-bold text-text-primary mb-6">
						Reviews{" "}
						<span className="text-text-muted font-normal text-lg">
							({movie.reviewCount})
						</span>
					</h2>
					<Suspense
						fallback={
							<div className="flex flex-col gap-4">
								{[1, 2, 3].map((i) => (
									<ReviewSkeleton key={i} />
								))}
							</div>
						}
					>
						<ReviewsSection movieId={movie.id} />
					</Suspense>
				</div>
			</div>
		</div>
	);
}
