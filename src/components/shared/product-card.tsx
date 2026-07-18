import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/shared/rating-stars";
import { PriceTag } from "@/components/shared/price-tag";
import { FallbackImage } from "@/components/shared/fallback-image";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import type { ProductCardData } from "@/features/products/types";

interface ProductCardProps {
  product: ProductCardData;
}

export function ProductCard({ product }: ProductCardProps) {
  const outOfStock = product.stock <= 0;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-muted">
        {product.images[0] ? (
          <FallbackImage
            src={product.images[0]}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No image
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.isNewArrival && <Badge variant="secondary">New</Badge>}
          {product.discountPrice && <Badge variant="success">Sale</Badge>}
          {outOfStock && <Badge variant="destructive">Out of stock</Badge>}
        </div>
      </Link>

      <WishlistButton
        productId={product.id}
        variant="icon-floating"
        className="absolute right-3 top-3"
      />

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {product.category.name}
        </p>
        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug hover:text-primary">
            {product.title}
          </h3>
        </Link>
        <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
        <div className="mt-auto pt-1">
          <PriceTag price={product.price} discountPrice={product.discountPrice} />
        </div>
      </div>
    </div>
  );
}
