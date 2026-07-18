import { prisma } from "@/lib/prisma";
import { normalizeStringArray } from "@/lib/prisma-array";
import { subDays, startOfDay, format } from "date-fns";

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  revenueChangePercent: number;
  ordersChangePercent: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const now = new Date();
  const last30Start = subDays(now, 30);
  const prev30Start = subDays(now, 60);

  const [
    totalRevenueAgg,
    totalOrders,
    totalProducts,
    totalCustomers,
    last30RevenueAgg,
    prev30RevenueAgg,
    last30Orders,
    prev30Orders,
  ] = await Promise.all([
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { not: "CANCELLED" } },
    }),
    prisma.order.count({ where: { status: { not: "CANCELLED" } } }),
    prisma.product.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { not: "CANCELLED" }, createdAt: { gte: last30Start } },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: {
        status: { not: "CANCELLED" },
        createdAt: { gte: prev30Start, lt: last30Start },
      },
    }),
    prisma.order.count({
      where: { status: { not: "CANCELLED" }, createdAt: { gte: last30Start } },
    }),
    prisma.order.count({
      where: { status: { not: "CANCELLED" }, createdAt: { gte: prev30Start, lt: last30Start } },
    }),
  ]);

  const last30Revenue = last30RevenueAgg._sum.total?.toNumber() ?? 0;
  const prev30Revenue = prev30RevenueAgg._sum.total?.toNumber() ?? 0;

  return {
    totalRevenue: totalRevenueAgg._sum.total?.toNumber() ?? 0,
    totalOrders,
    totalProducts,
    totalCustomers,
    revenueChangePercent: percentChange(prev30Revenue, last30Revenue),
    ordersChangePercent: percentChange(prev30Orders, last30Orders),
  };
}

function percentChange(previous: number, current: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

export interface SalesChartPoint {
  date: string;
  revenue: number;
  orders: number;
}

export async function getSalesChartData(days = 14): Promise<SalesChartPoint[]> {
  const startDate = startOfDay(subDays(new Date(), days - 1));

  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: startDate }, status: { not: "CANCELLED" } },
    select: { total: true, createdAt: true },
  });

  const buckets = new Map<string, { revenue: number; orders: number }>();
  for (let i = 0; i < days; i++) {
    const key = format(subDays(new Date(), days - 1 - i), "MMM d");
    buckets.set(key, { revenue: 0, orders: 0 });
  }

  for (const order of orders) {
    const key = format(order.createdAt, "MMM d");
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.revenue += order.total.toNumber();
      bucket.orders += 1;
    }
  }

  return Array.from(buckets.entries()).map(([date, value]) => ({
    date,
    revenue: Math.round(value.revenue),
    orders: value.orders,
  }));
}

export interface TopSellingProduct {
  id: string;
  title: string;
  image: string | null;
  soldCount: number;
  revenue: number;
  stock: number;
}

export async function getTopSellingProducts(limit = 5): Promise<TopSellingProduct[]> {
  const products = await prisma.product.findMany({
    orderBy: { soldCount: "desc" },
    take: limit,
    select: {
      id: true,
      title: true,
      images: true,
      soldCount: true,
      stock: true,
      price: true,
      discountPrice: true,
    },
  });

  return products.map((p) => ({
    id: p.id,
    title: p.title,
    image: normalizeStringArray(p.images)[0] ?? null,
    soldCount: p.soldCount,
    stock: p.stock,
    revenue: Math.round((p.discountPrice?.toNumber() ?? p.price.toNumber()) * p.soldCount),
  }));
}

export interface RecentOrderRow {
  id: string;
  orderNumber: string;
  customerName: string | null;
  customerEmail: string;
  status: string;
  total: number;
  createdAt: Date;
}

export async function getRecentOrders(limit = 8): Promise<RecentOrderRow[]> {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
    },
  });

  return orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    customerName: order.user.name,
    customerEmail: order.user.email,
    status: order.status,
    total: order.total.toNumber(),
    createdAt: order.createdAt,
  }));
}
