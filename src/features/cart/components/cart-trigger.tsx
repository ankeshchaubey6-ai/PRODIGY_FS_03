"use client";

import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/features/cart/hooks/use-cart-store";
import { useHasMounted } from "@/hooks/use-has-mounted";

export function CartTrigger() {
  const hasMounted = useHasMounted();
  const itemCount = useCartStore((s) => s.getItemCount());
  const openDrawer = useCartStore((s) => s.openDrawer);

  const displayCount = hasMounted ? itemCount : 0;

  return (
    <Button variant="ghost" size="icon" aria-label="Open cart" className="relative" onClick={openDrawer}>
      <ShoppingCart className="h-5 w-5" />
      {displayCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
          {displayCount > 99 ? "99+" : displayCount}
        </span>
      )}
    </Button>
  );
}
