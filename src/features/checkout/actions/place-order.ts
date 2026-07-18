"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { generateOrderNumber } from "@/lib/utils";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { TAX_RATE, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from "@/lib/constants";
import { placeOrderSchema, type PlaceOrderValues } from "@/features/checkout/schemas/checkout-schema";
import { PaymentStatus, ProductStatus } from "@prisma/client";

interface PlaceOrderResult {
  success: boolean;
  message: string;
  orderId?: string;
  orderNumber?: string;
}

export async function placeOrder(values: PlaceOrderValues): Promise<PlaceOrderResult> {
  const user = await requireUser();

  const parsed = placeOrderSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid order details." };
  }

  const { addressId, paymentMethod, couponCode, items } = parsed.data;

  // ---- Verify the address belongs to this user ----
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId: user.id },
  });
  if (!address) {
    return { success: false, message: "Selected address could not be found." };
  }

  // ---- Re-fetch products server-side (never trust client-sent prices) ----
  const productIds = items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, status: ProductStatus.ACTIVE },
  });

  if (products.length !== productIds.length) {
    return { success: false, message: "Some items in your cart are no longer available." };
  }

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product || product.stock < item.quantity) {
      return {
        success: false,
        message: `${product?.title ?? "An item"} doesn't have enough stock right now.`,
      };
    }
  }

  const subtotal = items.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.productId)!;
    const unitPrice = product.discountPrice ? product.discountPrice.toNumber() : product.price.toNumber();
    return sum + unitPrice * item.quantity;
  }, 0);

  // ---- Re-validate coupon server-side ----
  let discount = 0;
  let couponId: string | null = null;

  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({ where: { code: couponCode.toUpperCase() } });
    const minOrderValue = coupon?.minOrderValue.toNumber() ?? 0;

    const isValid =
      coupon &&
      coupon.isActive &&
      (!coupon.expiresAt || coupon.expiresAt >= new Date()) &&
      (coupon.usageLimit === null || coupon.usedCount < coupon.usageLimit) &&
      subtotal >= minOrderValue;

    if (isValid && coupon) {
      discount =
        coupon.type === "PERCENT" ? (subtotal * coupon.value.toNumber()) / 100 : coupon.value.toNumber();
      discount = Math.min(discount, subtotal);
      couponId = coupon.id;
    }
  }

  const taxableAmount = subtotal - discount;
  const tax = Math.round(taxableAmount * TAX_RATE);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : STANDARD_SHIPPING_FEE;
  const total = Math.max(0, taxableAmount + tax + shipping);

  try {
    const order = await prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: user.id,
          addressId: address.id,
          paymentMethod,
          paymentStatus: paymentMethod === "COD" ? PaymentStatus.PENDING : PaymentStatus.PAID,
          subtotal,
          tax,
          shipping,
          discount,
          total,
          couponId,
          items: {
            create: items.map((item) => {
              const product = products.find((p) => p.id === item.productId)!;
              const unitPrice = product.discountPrice
                ? product.discountPrice.toNumber()
                : product.price.toNumber();
              return {
                productId: product.id,
                quantity: item.quantity,
                priceAtPurchase: unitPrice,
              };
            }),
          },
        },
      });

      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
            soldCount: { increment: item.quantity },
          },
        });

        await tx.inventoryLog.create({
          data: {
            productId: item.productId,
            change: -item.quantity,
            reason: "SALE",
            actorId: user.id,
            note: `Order ${createdOrder.orderNumber}`,
          },
        });
      }

      if (couponId) {
        await tx.coupon.update({
          where: { id: couponId },
          data: { usedCount: { increment: 1 } },
        });
      }

      await tx.notification.create({
        data: {
          userId: user.id,
          type: "ORDER_PLACED",
          title: "Order placed",
          message: `Your order ${createdOrder.orderNumber} has been placed successfully.`,
          link: `/orders/${createdOrder.id}`,
        },
      });

      return createdOrder;
    });

    await sendOrderConfirmationEmail({
      to: user.email,
      customerName: user.name ?? "there",
      orderNumber: order.orderNumber,
      orderId: order.id,
      total,
      createdAt: order.createdAt,
      items: items.map((item) => {
        const product = products.find((p) => p.id === item.productId)!;
        const unitPrice = product.discountPrice
          ? product.discountPrice.toNumber()
          : product.price.toNumber();
        return { title: product.title, quantity: item.quantity, priceAtPurchase: unitPrice };
      }),
    });

    return {
      success: true,
      message: "Order placed successfully.",
      orderId: order.id,
      orderNumber: order.orderNumber,
    };
  } catch (error) {
    console.error("Order placement failed:", error);
    return { success: false, message: "Something went wrong while placing your order. Please try again." };
  }
}
