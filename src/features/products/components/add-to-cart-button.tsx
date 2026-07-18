"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/features/cart/hooks/use-cart-store";

interface AddToCartButtonProps {
  productId: string;
  slug: string;
  title: string;
  price: number;
  discountPrice: number | null;
  image: string | null;
  stock: number;
}

export function AddToCartButton({
  productId,
  slug,
  title,
  price,
  discountPrice,
  image,
  stock,
}: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const outOfStock = stock <= 0;

  function increment() {
    setQuantity((q) => Math.min(stock, q + 1));
  }

  function decrement() {
    setQuantity((q) => Math.max(1, q - 1));
  }

  function handleAddToCart() {
    addItem({ productId, slug, title, price, discountPrice, image, stock }, quantity);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-lg border border-input">
        <button
          onClick={decrement}
          disabled={outOfStock}
          className="flex h-10 w-10 items-center justify-center disabled:opacity-40"
          aria-label="Decrease quantity"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-10 text-center text-sm font-medium">{quantity}</span>
        <button
          onClick={increment}
          disabled={outOfStock || quantity >= stock}
          className="flex h-10 w-10 items-center justify-center disabled:opacity-40"
          aria-label="Increase quantity"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <Button onClick={handleAddToCart} disabled={outOfStock} size="lg" className="flex-1 sm:flex-none">
        <ShoppingCart className="h-4 w-4" />
        {outOfStock ? "Out of Stock" : "Add to Cart"}
      </Button>
    </div>
  );
}
