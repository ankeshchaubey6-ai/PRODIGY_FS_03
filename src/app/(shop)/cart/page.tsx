"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { CartItemRow } from "@/features/cart/components/cart-item-row";
import { CouponInput } from "@/features/cart/components/coupon-input";
import { OrderSummary } from "@/features/cart/components/order-summary";
import { useCartStore } from "@/features/cart/hooks/use-cart-store";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { Skeleton } from "@/components/ui/skeleton";

export default function CartPage() {
  const hasMounted = useHasMounted();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  if (!hasMounted) {
    return (
      <div className="container py-10">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-4 h-8 w-48" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container flex flex-col items-center justify-center gap-4 py-24 text-center">
        <ShoppingBag className="h-12 w-12 text-muted-foreground" />
        <h1 className="font-display text-2xl font-bold">Your cart is empty</h1>
        <p className="max-w-sm text-muted-foreground">
          Looks like you haven&apos;t added anything yet. Start exploring our products.
        </p>
        <Button asChild className="mt-2">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <Breadcrumbs items={[{ label: "Cart" }]} />

      <div className="mt-4 mb-8 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Your Cart ({items.length} {items.length === 1 ? "item" : "items"})
        </h1>
        <button
          onClick={clearCart}
          className="text-sm font-medium text-muted-foreground hover:text-destructive"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-4 rounded-2xl border border-border p-6">
          {items.map((item) => (
            <CartItemRow key={item.productId} item={item} />
          ))}
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-border p-6">
            <h2 className="mb-3 text-sm font-semibold">Have a coupon?</h2>
            <CouponInput />
          </div>
          <OrderSummary />
        </div>
      </div>
    </div>
  );
}
