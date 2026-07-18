"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/features/cart/hooks/use-cart-store";
import { formatCurrency } from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";

interface OrderSummaryProps {
  showCheckoutButton?: boolean;
  compact?: boolean;
}

export function OrderSummary({ showCheckoutButton = true, compact = false }: OrderSummaryProps) {
  const totals = useCartStore((s) => s.getTotals());
  const itemCount = useCartStore((s) => s.getItemCount());

  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.subtotal);

  return (
    <div className={compact ? "flex flex-col gap-3" : "flex flex-col gap-4 rounded-2xl border border-border p-6"}>
      {!compact && <h2 className="font-display text-lg font-semibold">Order Summary</h2>}

      {amountToFreeShipping > 0 && totals.subtotal > 0 && (
        <p className="rounded-lg bg-accent px-3 py-2 text-xs font-medium text-accent-foreground">
          Add {formatCurrency(amountToFreeShipping)} more for free shipping!
        </p>
      )}

      <div className="flex flex-col gap-2 text-sm">
        <Row label={`Subtotal (${itemCount} items)`} value={formatCurrency(totals.subtotal)} />
        {totals.discount > 0 && (
          <Row label="Discount" value={`-${formatCurrency(totals.discount)}`} highlight="success" />
        )}
        <Row label="Tax" value={formatCurrency(totals.tax)} />
        <Row
          label="Shipping"
          value={totals.shipping === 0 ? "Free" : formatCurrency(totals.shipping)}
          highlight={totals.shipping === 0 ? "success" : undefined}
        />
      </div>

      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className="font-semibold">Total</span>
        <span className="font-display text-xl font-bold">{formatCurrency(totals.total)}</span>
      </div>

      {showCheckoutButton && (
        <Button asChild size="lg" disabled={itemCount === 0} className="mt-1">
          <Link href="/checkout">Proceed to Checkout</Link>
        </Button>
      )}
    </div>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: "success";
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={highlight === "success" ? "font-medium text-success" : "font-medium"}>
        {value}
      </span>
    </div>
  );
}
