"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/features/cart/hooks/use-cart-store";
import { placeOrder } from "@/features/checkout/actions/place-order";
import type { PaymentMethod } from "@/lib/constants";

interface PlaceOrderButtonProps {
  addressId: string | null;
  paymentMethod: PaymentMethod;
}

export function PlaceOrderButton({ addressId, paymentMethod }: PlaceOrderButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const items = useCartStore((s) => s.items);
  const coupon = useCartStore((s) => s.coupon);
  const clearCart = useCartStore((s) => s.clearCart);

  async function handlePlaceOrder() {
    if (!addressId) {
      toast.error("Please select or add a delivery address.");
      return;
    }
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setLoading(true);

    const result = await placeOrder({
      addressId,
      paymentMethod,
      couponCode: coupon?.code,
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
    });

    setLoading(false);

    if (!result.success || !result.orderId) {
      toast.error(result.message);
      return;
    }

    clearCart();
    router.push(`/checkout/success?orderId=${result.orderId}`);
  }

  return (
    <Button size="lg" className="w-full" disabled={loading} onClick={handlePlaceOrder}>
      {loading ? "Placing Order…" : "Place Order"}
    </Button>
  );
}
