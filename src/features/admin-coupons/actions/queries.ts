import { prisma } from "@/lib/prisma";

export interface AdminCouponRow {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrderValue: number;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: Date | null;
}

export async function getAdminCoupons(): Promise<AdminCouponRow[]> {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return coupons.map((c) => ({
    id: c.id,
    code: c.code,
    type: c.type,
    value: c.value.toNumber(),
    minOrderValue: c.minOrderValue.toNumber(),
    usageLimit: c.usageLimit,
    usedCount: c.usedCount,
    isActive: c.isActive,
    expiresAt: c.expiresAt,
  }));
}

export async function getCouponForEdit(couponId: string) {
  const coupon = await prisma.coupon.findUnique({ where: { id: couponId } });
  if (!coupon) return null;

  return {
    id: coupon.id,
    code: coupon.code,
    type: coupon.type as "PERCENT" | "FLAT",
    value: coupon.value.toNumber(),
    minOrderValue: coupon.minOrderValue.toNumber(),
    usageLimit: coupon.usageLimit ?? ("" as const),
    isActive: coupon.isActive,
    expiresAt: coupon.expiresAt ? coupon.expiresAt.toISOString().slice(0, 10) : "",
  };
}
