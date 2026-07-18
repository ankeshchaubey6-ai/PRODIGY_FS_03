"use client";

import { Truck, ShieldCheck, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/shared/rating-stars";
import { PriceTag } from "@/components/shared/price-tag";
import { AddToCartButton } from "@/features/products/components/add-to-cart-button";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import type { ProductDetail } from "@/features/products/actions/queries";

interface ProductInfoProps {
  product: ProductDetail;
}

export function ProductInfo({ product }: ProductInfoProps) {
  const inStock = product.stock > 0;
  const lowStock = inStock && product.stock <= 10;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-primary">
          {product.category.name}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {product.title}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <RatingStars rating={product.rating} reviewCount={product.reviewCount} size="md" />
        <span className="text-xs text-muted-foreground">SKU: {product.sku}</span>
      </div>

      <PriceTag price={product.price} discountPrice={product.discountPrice} size="lg" />

      <div>
        {inStock ? (
          <Badge variant={lowStock ? "warning" : "success"}>
            {lowStock ? `Only ${product.stock} left in stock` : "In Stock"}
          </Badge>
        ) : (
          <Badge variant="destructive">Out of Stock</Badge>
        )}
      </div>

      <p className="leading-relaxed text-muted-foreground">{product.description}</p>

      <div className="flex items-center gap-3">
        <AddToCartButton
          productId={product.id}
          slug={product.slug}
          title={product.title}
          price={product.price}
          discountPrice={product.discountPrice}
          image={product.images[0] ?? null}
          stock={product.stock}
        />
        <WishlistButton productId={product.id} />
      </div>

      <div className="mt-2 grid gap-3 rounded-xl border border-border p-4 sm:grid-cols-3">
        <InfoItem icon={Truck} label="Fast local delivery" />
        <InfoItem icon={ShieldCheck} label="Secure payment" />
        <InfoItem icon={RotateCcw} label="7-day easy returns" />
      </div>
    </div>
  );
}

function InfoItem({ icon: Icon, label }: { icon: typeof Truck; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 shrink-0 text-primary" />
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
    </div>
  );
}
