import Link from "next/link";
import { PackageX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <div className="container flex flex-col items-center justify-center gap-4 py-24 text-center">
      <PackageX className="h-12 w-12 text-muted-foreground" />
      <h1 className="font-display text-2xl font-bold">Product Not Found</h1>
      <p className="max-w-sm text-muted-foreground">
        This product may have been removed or the link is incorrect.
      </p>
      <Button asChild className="mt-2">
        <Link href="/products">Browse All Products</Link>
      </Button>
    </div>
  );
}
