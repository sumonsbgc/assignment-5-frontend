import { Skeleton } from "@/components/ui/skeleton";

export default function MovieDetailLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <Skeleton className="w-48 md:w-64 aspect-[2/3] rounded-xl shrink-0" />
        <div className="flex flex-col gap-4 flex-1">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-12 w-48" />
        </div>
      </div>
    </div>
  );
}
