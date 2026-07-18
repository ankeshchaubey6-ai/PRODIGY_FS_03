import Image from "next/image";
import { formatCurrency } from "@/lib/utils";
import type { CartLineItem } from "@/features/cart/types";

interface CheckoutReviewProps {
  items: CartLineItem[];
}

export function CheckoutReview({ items }: CheckoutReviewProps) {
  return (
    <div className="rounded-2xl border border-border p-6">
      <h3 className="mb-4 font-display text-lg font-semibold">Review Order ({items.length})</h3>
      <div className="flex flex-col gap-4">
        {items.map((item) => {
          const unitPrice = item.discountPrice ?? item.price;
          return (
            <div key={item.productId} className="flex items-center gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                {item.image && <Image src={item.image} alt={item.title} fill className="object-cover" />}
              </div>
              <div className="flex-1">
                <p className="line-clamp-1 text-sm font-medium">{item.title}</p>
                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <span className="text-sm font-semibold">{formatCurrency(unitPrice * item.quantity)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
