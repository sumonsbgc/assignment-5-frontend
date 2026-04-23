import { MovieGridSkeleton } from "@/modules/shared/components/skeletons/MovieCardSkeleton";

export default function MoviesLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <MovieGridSkeleton count={24} />
    </div>
  );
}
