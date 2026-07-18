import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CouponForm } from "@/features/admin-coupons/components/coupon-form";
import { getCouponForEdit } from "@/features/admin-coupons/actions/queries";

export const metadata: Metadata = {
  title: "Edit Coupon",
};

interface EditCouponPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCouponPage({ params }: EditCouponPageProps) {
  const { id } = await params;
  const coupon = await getCouponForEdit(id);

  if (!coupon) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Edit Coupon</h1>
        <p className="mt-1 text-sm text-muted-foreground">{coupon.code}</p>
      </div>
      <div className="max-w-xl">
        <CouponForm
          couponId={coupon.id}
          defaultValues={{
            code: coupon.code,
            type: coupon.type,
            value: coupon.value,
            minOrderValue: coupon.minOrderValue,
            usageLimit: coupon.usageLimit,
            isActive: coupon.isActive,
            expiresAt: coupon.expiresAt,
          }}
        />
      </div>
    </div>
  );
}
