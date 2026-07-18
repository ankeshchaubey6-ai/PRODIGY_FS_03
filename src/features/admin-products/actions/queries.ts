import { prisma } from "@/lib/prisma";
import { normalizeStringArray } from "@/lib/prisma-array";
import { ADMIN_TABLE_PAGE_SIZE } from "@/lib/constants";

export interface AdminProductRow {
  id: string;
  title: string;
  sku: string;
  image: string | null;
  price: number;
  discountPrice: number | null;
  stock: number;
  status: string;
  categoryName: string;
}

interface GetAdminProductsOptions {
  page?: number;
  search?: string;
}

export async function getAdminProducts({ page = 1, search }: GetAdminProductsOptions) {
  const where = search
    ? {
        OR: [
          { title: { contains: search, mode: "insensitive" as const } },
          { sku: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ADMIN_TABLE_PAGE_SIZE,
      take: ADMIN_TABLE_PAGE_SIZE,
      select: {
        id: true,
        title: true,
        sku: true,
        images: true,
        price: true,
        discountPrice: true,
        stock: true,
        status: true,
        category: { select: { name: true } },
      },
    }),
  ]);

  const rows: AdminProductRow[] = products.map((p) => ({
    id: p.id,
    title: p.title,
    sku: p.sku,
    image: normalizeStringArray(p.images)[0] ?? null,
    price: p.price.toNumber(),
    discountPrice: p.discountPrice ? p.discountPrice.toNumber() : null,
    stock: p.stock,
    status: p.status,
    categoryName: p.category.name,
  }));

  return {
    products: rows,
    total,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_TABLE_PAGE_SIZE)),
  };
}

export async function getProductForEdit(productId: string) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return null;

  return {
    id: product.id,
    title: product.title,
    description: product.description,
    price: product.price.toNumber(),
    discountPrice: product.discountPrice ? product.discountPrice.toNumber() : ("" as const),
    sku: product.sku,
    stock: product.stock,
    categoryId: product.categoryId,
    images: normalizeStringArray(product.images),
    specs: Object.entries((product.specs as Record<string, string>) ?? {}).map(([key, value]) => ({
      key,
      value,
    })),
    status: product.status,
    isFeatured: product.isFeatured,
    isNewArrival: product.isNewArrival,
  };
}

export async function getCategoryOptions() {
  return prisma.category.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
}
