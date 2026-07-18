"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

interface OrderActionResult {
  success: boolean;
  message: string;
}

const CANCELLABLE_STATUSES = ["PENDING", "PROCESSING"] as const;
const RETURN_WINDOW_DAYS = 7;

export async function cancelOrder(orderId: string, reason: string): Promise<OrderActionResult> {
  const user = await requireUser();

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: user.id },
    include: { items: true },
  });

  if (!order) {
    return { success: false, message: "Order not found." };
  }

  if (!CANCELLABLE_STATUSES.includes(order.status as (typeof CANCELLABLE_STATUSES)[number])) {
    return {
      success: false,
      message: `Orders that are already ${order.status.toLowerCase()} can't be cancelled.`,
    };
  }

  if (!reason.trim()) {
    return { success: false, message: "Please tell us why you're cancelling this order." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED", cancelReason: reason.trim() },
    });

    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity }, soldCount: { decrement: item.quantity } },
      });

      await tx.inventoryLog.create({
        data: {
          productId: item.productId,
          change: item.quantity,
          reason: "RETURN",
          actorId: user.id,
          note: `Order ${order.orderNumber} cancelled`,
        },
      });
    }

    await tx.notification.create({
      data: {
        userId: user.id,
        type: "ORDER_CANCELLED",
        title: "Order cancelled",
        message: `Your order ${order.orderNumber} has been cancelled.`,
        link: `/orders/${order.id}`,
      },
    });
  });

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");

  return { success: true, message: "Order cancelled successfully." };
}

export async function requestReturn(orderId: string, reason: string): Promise<OrderActionResult> {
  const user = await requireUser();

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: user.id },
  });

  if (!order) {
    return { success: false, message: "Order not found." };
  }

  if (order.status !== "DELIVERED") {
    return { success: false, message: "Only delivered orders are eligible for return." };
  }

  const daysSinceDelivery = Math.floor((Date.now() - order.updatedAt.getTime()) / (1000 * 60 * 60 * 24));
  if (daysSinceDelivery > RETURN_WINDOW_DAYS) {
    return {
      success: false,
      message: `The ${RETURN_WINDOW_DAYS}-day return window for this order has passed.`,
    };
  }

  if (!reason.trim()) {
    return { success: false, message: "Please tell us why you'd like to return this order." };
  }

  await prisma.order.update({
    where: { id: order.id },
    data: { status: "RETURNED", returnReason: reason.trim() },
  });

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");

  return { success: true, message: "Return request submitted. We'll be in touch shortly." };
}
