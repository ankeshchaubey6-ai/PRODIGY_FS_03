import { prisma } from "@/lib/prisma";
import { normalizeStringArray } from "@/lib/prisma-array";
import { ADMIN_TABLE_PAGE_SIZE } from "@/lib/constants";

const LOW_STOCK_THRESHOLD = 10;

export interface InventoryOverview {
  totalProducts: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalStockValue: number;
}

export async function getInventoryOverview(): Promise<InventoryOverview> {
  const [totalProducts, lowStockCount, outOfStockCount, products] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { stock: { gt: 0, lte: LOW_STOCK_THRESHOLD } } }),
    prisma.product.count({ where: { stock: 0 } }),
    prisma.product.findMany({ select: { stock: true, price: true } }),
  ]);

  const totalStockValue = products.reduce((sum, p) => sum + p.stock * p.price.toNumber(), 0);

  return { totalProducts, lowStockCount, outOfStockCount, totalStockValue };
}

export interface InventoryProductRow {
  id: string;
  title: string;
  sku: string;
  image: string | null;
  stock: number;
  price: number;
}

interface GetInventoryProductsOptions {
  page?: number;
  filter?: "all" | "low-stock" | "out-of-stock";
}

export async function getInventoryProducts({ page = 1, filter = "all" }: GetInventoryProductsOptions) {
  const where =
    filter === "low-stock"
      ? { stock: { gt: 0, lte: LOW_STOCK_THRESHOLD } }
      : filter === "out-of-stock"
        ? { stock: 0 }
        : {};

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { stock: "asc" },
      skip: (page - 1) * ADMIN_TABLE_PAGE_SIZE,
      take: ADMIN_TABLE_PAGE_SIZE,
      select: { id: true, title: true, sku: true, images: true, stock: true, price: true },
    }),
  ]);

  const rows: InventoryProductRow[] = products.map((p) => ({
    id: p.id,
    title: p.title,
    sku: p.sku,
    image: normalizeStringArray(p.images)[0] ?? null,
    stock: p.stock,
    price: p.price.toNumber(),
  }));

  return { products: rows, total, totalPages: Math.max(1, Math.ceil(total / ADMIN_TABLE_PAGE_SIZE)) };
}

export interface InventoryLogRow {
  id: string;
  productTitle: string;
  change: number;
  reason: string;
  note: string | null;
  actorName: string | null;
  createdAt: Date;
}

export async function getInventoryLogs(limit = 20): Promise<InventoryLogRow[]> {
  const logs = await prisma.inventoryLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      change: true,
      reason: true,
      note: true,
      createdAt: true,
      product: { select: { title: true } },
      actor: { select: { name: true } },
    },
  });

  return logs.map((log) => ({
    id: log.id,
    productTitle: log.product.title,
    change: log.change,
    reason: log.reason,
    note: log.note,
    actorName: log.actor?.name ?? null,
    createdAt: log.createdAt,
  }));
}
