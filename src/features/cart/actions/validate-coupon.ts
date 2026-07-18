"use server";

import { prisma } from "@/lib/prisma";

interface ValidateCouponResult {
  success: boolean;
  message: string;
  coupon?: {
    code: string;
    type: "PERCENT" | "FLAT";
    value: number;
    minOrderValue: number;
  };
}

export async function validateCoupon(code: string, subtotal: number): Promise<ValidateCouponResult> {
  const trimmedCode = code.trim().toUpperCase();

  if (!trimmedCode) {
    return { success: false, message: "Please enter a coupon code." };
  }

  const coupon = await prisma.coupon.findUnique({ where: { code: trimmedCode } });

  if (!coupon) {
    return { success: false, message: "Invalid coupon code." };
  }

  if (!coupon.isActive) {
    return { success: false, message: "This coupon is no longer active." };
  }

  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return { success: false, message: "This coupon has expired." };
  }

  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { success: false, message: "This coupon has reached its usage limit." };
  }

  const minOrderValue = coupon.minOrderValue.toNumber();
  if (subtotal < minOrderValue) {
    return {
      success: false,
      message: `Add ₹${minOrderValue - subtotal} more to use this coupon.`,
    };
  }

  return {
    success: true,
    message: "Coupon applied successfully!",
    coupon: {
      code: coupon.code,
      type: coupon.type,
      value: coupon.value.toNumber(),
      minOrderValue,
    },
  };
}
