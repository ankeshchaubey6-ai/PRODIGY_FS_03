import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "sonner";
import type { CartLineItem, AppliedCoupon, CartTotals } from "@/features/cart/types";
import { TAX_RATE, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from "@/lib/constants";

interface CartState {
  items: CartLineItem[];
  coupon: AppliedCoupon | null;
  isDrawerOpen: boolean;

  addItem: (item: Omit<CartLineItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (coupon: AppliedCoupon) => void;
  removeCoupon: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;

  getItemCount: () => number;
  getTotals: () => CartTotals;
}

function computeUnitPrice(item: CartLineItem): number {
  return item.discountPrice ?? item.price;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      isDrawerOpen: false,

      addItem: (item, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.productId === item.productId);

          if (existing) {
            const nextQuantity = Math.min(item.stock, existing.quantity + quantity);
            return {
              items: state.items.map((i) =>
                i.productId === item.productId ? { ...i, quantity: nextQuantity } : i
              ),
            };
          }

          return {
            items: [
              ...state.items,
              { ...item, quantity: Math.min(item.stock, Math.max(1, quantity)) },
            ],
          };
        });

        toast.success(`${item.title} added to cart`);
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        set((state) => ({
          items: state.items
            .map((i) =>
              i.productId === productId
                ? { ...i, quantity: Math.min(i.stock, Math.max(1, quantity)) }
                : i
            )
            .filter((i) => i.quantity > 0),
        }));
      },

      clearCart: () => set({ items: [], coupon: null }),

      applyCoupon: (coupon) => set({ coupon }),
      removeCoupon: () => set({ coupon: null }),

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),

      getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      getTotals: () => {
        const { items, coupon } = get();
        const subtotal = items.reduce((sum, i) => sum + computeUnitPrice(i) * i.quantity, 0);

        let discount = 0;
        if (coupon && subtotal >= coupon.minOrderValue) {
          discount =
            coupon.type === "PERCENT" ? (subtotal * coupon.value) / 100 : coupon.value;
          discount = Math.min(discount, subtotal);
        }

        const taxableAmount = subtotal - discount;
        const tax = Math.round(taxableAmount * TAX_RATE);
        const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : STANDARD_SHIPPING_FEE;
        const total = Math.max(0, taxableAmount + tax + shipping);

        return { subtotal, discount, tax, shipping, total };
      },
    }),
    {
      name: "localmart-cart",
      partialize: (state) => ({ items: state.items, coupon: state.coupon }),
    }
  )
);
