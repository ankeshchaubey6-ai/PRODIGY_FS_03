"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { AddressSelector } from "@/features/checkout/components/address-selector";
import { PaymentMethodSelector } from "@/features/checkout/components/payment-method-selector";
import { CheckoutReview } from "@/features/checkout/components/checkout-review";
import { PlaceOrderButton } from "@/features/checkout/components/place-order-button";
import { OrderSummary } from "@/features/cart/components/order-summary";
import { useCartStore } from "@/features/cart/hooks/use-cart-store";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/constants";
import type { Address } from "@prisma/client";

interface CheckoutClientProps {
  addresses: Address[];
}

export function CheckoutClient({ addresses: initialAddresses }: CheckoutClientProps) {
  const hasMounted = useHasMounted();
  const items = useCartStore((s) => s.items);

  const [addresses, setAddresses] = useState(initialAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    initialAddresses.find((a) => a.isDefault)?.id ?? initialAddresses[0]?.id ?? null
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PAYMENT_METHODS.COD);

  if (!hasMounted) {
    return (
      <div className="container py-10">
        <Skeleton className="h-4 w-24" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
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
          Add some products before proceeding to checkout.
        </p>
        <Button asChild className="mt-2">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <Breadcrumbs items={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]} />

      <h1 className="mt-4 mb-8 font-display text-2xl font-bold tracking-tight">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <AddressSelector
            addresses={addresses}
            selectedAddressId={selectedAddressId}
            onSelect={setSelectedAddressId}
            onAddressAdded={(address) => {
              setSelectedAddressId(address.id);
              setAddresses((prev) =>
                prev.some((a) => a.id === address.id) ? prev : [address, ...prev]
              );
            }}
          />

          <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />

          <CheckoutReview items={items} />
        </div>

        <div className="flex flex-col gap-4">
          <OrderSummary showCheckoutButton={false} />
          <PlaceOrderButton addressId={selectedAddressId} paymentMethod={paymentMethod} />
        </div>
      </div>
    </div>
  );
}
