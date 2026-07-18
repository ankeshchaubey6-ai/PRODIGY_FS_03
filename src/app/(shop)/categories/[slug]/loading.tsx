import { Skeleton } from "@/components/ui/skeleton";
import { ProductGridSkeleton } from "@/components/shared/product-grid-skeleton";

export default function CategoryDetailLoading() {
  return (
    <div className="container py-10">
      <Skeleton className="h-4 w-40" />
      <div className="mt-4 mb-8 space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      <ProductGridSkeleton count={12} />
    </div>
  );
}
