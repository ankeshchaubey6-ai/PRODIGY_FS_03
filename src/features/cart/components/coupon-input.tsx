"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Tag, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/features/cart/hooks/use-cart-store";
import { validateCoupon } from "@/features/cart/actions/validate-coupon";

export function CouponInput() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const coupon = useCartStore((s) => s.coupon);
  const subtotal = useCartStore((s) => s.getTotals().subtotal);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    const result = await validateCoupon(code, subtotal);
    setLoading(false);

    if (!result.success || !result.coupon) {
      toast.error(result.message);
      return;
    }

    applyCoupon(result.coupon);
    toast.success(result.message);
    setCode("");
  }

  if (coupon) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-success/30 bg-success/10 px-3 py-2.5">
        <div className="flex items-center gap-2 text-sm font-medium text-success">
          <Tag className="h-4 w-4" />
          {coupon.code} applied
        </div>
        <button
          onClick={removeCoupon}
          aria-label="Remove coupon"
          className="text-muted-foreground hover:text-destructive"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Enter coupon code"
        className="flex-1"
      />
      <Button type="submit" variant="outline" disabled={loading}>
        {loading ? "Checking…" : "Apply"}
      </Button>
    </form>
  );
}
