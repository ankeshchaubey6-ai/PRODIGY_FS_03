import type { Metadata } from "next";
import { CouponForm } from "@/features/admin-coupons/components/coupon-form";

export const metadata: Metadata = {
  title: "Add Coupon",
};

export default function NewCouponPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Add Coupon</h1>
        <p className="mt-1 text-sm text-muted-foreground">Create a new discount code.</p>
      </div>
      <div className="max-w-xl">
        <CouponForm />
      </div>
    </div>
  );
}
