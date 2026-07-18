export interface CartLineItem {
  productId: string;
  slug: string;
  title: string;
  price: number;
  discountPrice: number | null;
  image: string | null;
  stock: number;
  quantity: number;
}

export interface AppliedCoupon {
  code: string;
  type: "PERCENT" | "FLAT";
  value: number;
  minOrderValue: number;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
}
