import { prisma } from "@/lib/prisma";
import { normalizeStringArray } from "@/lib/prisma-array";
import type { OrderStatus } from "@prisma/client";

const ADMIN_ORDER_PAGE_SIZE = 10;

export interface OrderListItem {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  itemCount: number;
  thumbnail: string | null;
  createdAt: Date;
}

export async function getUserOrders(
  userId: string,
  page = 1,
  pageSize = ADMIN_ORDER_PAGE_SIZE
): Promise<{ orders: OrderListItem[]; total: number; totalPages: number }> {
  const [total, orders] = await Promise.all([
    prisma.order.count({ where: { userId } }),
    prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        items: {
          take: 1,
          include: { product: { select: { images: true } } },
        },
        _count: { select: { items: true } },
      },
    }),
  ]);

  return {
    orders: orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      total: order.total.toNumber(),
      itemCount: order._count.items,
      thumbnail: normalizeStringArray(order.items[0]?.product.images)[0] ?? null,
      createdAt: order.createdAt,
    })),
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getOrderDetail(orderId: string, userId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      address: true,
      coupon: { select: { code: true } },
      items: {
        include: {
          product: { select: { title: true, slug: true, images: true } },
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
    trackingNumber: order.trackingNumber,
    cancelReason: order.cancelReason,
    returnReason: order.returnReason,
    couponCode: order.coupon?.code ?? null,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    address: order.address,
    items: order.items.map((item) => ({
      id: item.id,
      title: item.product.title,
      slug: item.product.slug,
      image: normalizeStringArray(item.product.images)[0] ?? null,
      quantity: item.quantity,
      priceAtPurchase: item.priceAtPurchase.toNumber(),
    })),
  };
}

export type OrderDetail = NonNullable<Awaited<ReturnType<typeof getOrderDetail>>>;
