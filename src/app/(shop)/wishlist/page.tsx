import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyState } from "@/components/shared/empty-state";
import { getUserWishlist } from "@/features/wishlist/actions/wishlist-actions";

export const metadata: Metadata = {
  title: "My Wishlist",
};

export default async function WishlistPage() {
  const products = await getUserWishlist();

  return (
    <div className="container py-10">
      <Breadcrumbs items={[{ label: "Wishlist" }]} />

      <h1 className="mt-4 mb-8 font-display text-2xl font-bold tracking-tight">
        My Wishlist ({products.length})
      </h1>

      {products.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Tap the heart icon on any product to save it here for later."
          actionLabel="Browse Products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
