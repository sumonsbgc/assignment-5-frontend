import { Skeleton } from "@/components/ui/skeleton";

export default function CheckoutLoading() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 flex flex-col gap-6">
      <Skeleton className="h-5 w-16" />
      <Skeleton className="h-8 w-64" />
      <div className="grid md:grid-cols-[1fr_320px] gap-6">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </div>
  );
}
