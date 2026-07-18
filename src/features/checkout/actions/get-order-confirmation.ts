import { prisma } from "@/lib/prisma";
import { normalizeStringArray } from "@/lib/prisma-array";

export async function getOrderForConfirmation(orderId: string, userId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      address: true,
      items: {
        include: {
          product: { select: { title: true, images: true, slug: true } },
        },
      },
    },
  });

  if (!order) return null;

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    subtotal: order.subtotal.toNumber(),
    tax: order.tax.toNumber(),
    shipping: order.shipping.toNumber(),
    discount: order.discount.toNumber(),
    total: order.total.toNumber(),
    createdAt: order.createdAt,
    address: order.address,
    items: order.items.map((item) => ({
      id: item.id,
      title: item.product.title,
      image: normalizeStringArray(item.product.images)[0] ?? null,
      slug: item.product.slug,
      quantity: item.quantity,
      priceAtPurchase: item.priceAtPurchase.toNumber(),
    })),
  };
}
