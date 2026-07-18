"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { couponFormSchema, type CouponFormValues } from "@/features/admin-coupons/schemas/coupon-schema";

interface ActionResult {
  success: boolean;
  message: string;
}

export async function createCoupon(values: CouponFormValues): Promise<ActionResult> {
  await requireAdmin();

  const parsed = couponFormSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid coupon data." };
  }
  const data = parsed.data;

  const existing = await prisma.coupon.findUnique({ where: { code: data.code.toUpperCase() } });
  if (existing) {
    return { success: false, message: "A coupon with this code already exists." };
  }

  await prisma.coupon.create({
    data: {
      code: data.code.toUpperCase(),
      type: data.type,
      value: data.value,
      minOrderValue: data.minOrderValue,
      usageLimit: data.usageLimit === "" || data.usageLimit === undefined ? null : data.usageLimit,
      isActive: data.isActive,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
    },
  });

  revalidatePath("/admin/coupons");
  return { success: true, message: "Coupon created successfully." };
}

export async function updateCoupon(couponId: string, values: CouponFormValues): Promise<ActionResult> {
  await requireAdmin();

  const parsed = couponFormSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid coupon data." };
  }
  const data = parsed.data;

  const owner = await prisma.coupon.findUnique({ where: { code: data.code.toUpperCase() } });
  if (owner && owner.id !== couponId) {
    return { success: false, message: "Another coupon already uses this code." };
  }

  await prisma.coupon.update({
    where: { id: couponId },
    data: {
      code: data.code.toUpperCase(),
      type: data.type,
      value: data.value,
      minOrderValue: data.minOrderValue,
      usageLimit: data.usageLimit === "" || data.usageLimit === undefined ? null : data.usageLimit,
      isActive: data.isActive,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
    },
  });

  revalidatePath("/admin/coupons");
  return { success: true, message: "Coupon updated successfully." };
}

export async function deleteCoupon(couponId: string): Promise<ActionResult> {
  await requireAdmin();

  const usedInOrders = await prisma.order.count({ where: { couponId } });
  if (usedInOrders > 0) {
    await prisma.coupon.update({ where: { id: couponId }, data: { isActive: false } });
    revalidatePath("/admin/coupons");
    return { success: true, message: "Coupon has been used in past orders, so it was deactivated instead of deleted." };
  }

  await prisma.coupon.delete({ where: { id: couponId } });
  revalidatePath("/admin/coupons");
  return { success: true, message: "Coupon deleted successfully." };
}
