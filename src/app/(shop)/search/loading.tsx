import { Skeleton } from "@/components/ui/skeleton";
import { ProductGridSkeleton } from "@/components/shared/product-grid-skeleton";

export default function SearchLoading() {
  return (
    <div className="container py-10">
      <div className="mb-6 space-y-2">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="flex flex-col gap-8 lg:flex-row">
        <Skeleton className="h-96 w-full lg:w-64 lg:shrink-0" />
        <div className="flex-1">
          <ProductGridSkeleton count={8} />
        </div>
      </div>
    </div>
  );
}
