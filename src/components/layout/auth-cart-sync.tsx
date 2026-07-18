"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@clerk/nextjs";
import { useCartStore } from "@/features/cart/hooks/use-cart-store";

export function AuthCartSync() {
  const { isLoaded, isSignedIn } = useAuth();
  const clearCart = useCartStore((state) => state.clearCart);
  const closeDrawer = useCartStore((state) => state.closeDrawer);
  const hasCleared = useRef(false);

  useEffect(() => {
    if (!isLoaded || isSignedIn || hasCleared.current) {
      return;
    }

    closeDrawer();
    clearCart();
    hasCleared.current = true;
  }, [clearCart, closeDrawer, isLoaded, isSignedIn]);

  return null;
}
