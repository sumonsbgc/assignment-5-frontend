import { MovieGridSkeleton } from "@/modules/shared/components/skeletons/MovieCardSkeleton";

export default function RootLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <MovieGridSkeleton count={12} />
    </div>
  );
}
