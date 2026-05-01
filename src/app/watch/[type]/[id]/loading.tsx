import { Skeleton } from "@/components/ui/skeleton";

export default function WatchLoading() {
  return (
    <div className="min-h-screen bg-black flex flex-col">
      <div className="px-4 py-3">
        <Skeleton className="h-5 w-20" />
      </div>
      <div className="flex-1 flex items-center justify-center px-4 pb-8">
        <div className="w-full max-w-5xl">
          <Skeleton className="w-full aspect-video rounded-xl" />
        </div>
      </div>
    </div>
  );
}
