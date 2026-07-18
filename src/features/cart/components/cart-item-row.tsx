"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCartStore } from "@/features/cart/hooks/use-cart-store";
import { formatCurrency } from "@/lib/utils";
import type { CartLineItem } from "@/features/cart/types";

interface CartItemRowProps {
  item: CartLineItem;
  compact?: boolean;
}

export function CartItemRow({ item, compact = false }: CartItemRowProps) {
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const unitPrice = item.discountPrice ?? item.price;
  const lineTotal = unitPrice * item.quantity;

  return (
    <div className={compact ? "flex gap-3" : "flex gap-4 border-b border-border pb-4 last:border-none"}>
      <Link
        href={`/products/${item.slug}`}
        className={`relative shrink-0 overflow-hidden rounded-lg bg-muted ${
          compact ? "h-16 w-16" : "h-24 w-24"
        }`}
      >
        {item.image ? (
          <Image src={item.image} alt={item.title} fill className="object-cover" />
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/products/${item.slug}`} className="text-sm font-medium leading-snug hover:text-primary">
            {item.title}
          </Link>
          <button
            onClick={() => removeItem(item.productId)}
            aria-label="Remove item"
            className="shrink-0 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center rounded-lg border border-input">
            <button
              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
              className="flex h-8 w-8 items-center justify-center"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
              disabled={item.quantity >= item.stock}
              className="flex h-8 w-8 items-center justify-center disabled:opacity-40"
              aria-label="Increase quantity"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <span className="text-sm font-semibold">{formatCurrency(lineTotal)}</span>
        </div>
      </div>
    </div>
  );
}
