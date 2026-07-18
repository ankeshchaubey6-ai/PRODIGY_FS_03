import { prisma } from "@/lib/prisma";
import { normalizeStringArray } from "@/lib/prisma-array";
import { ProductStatus } from "@prisma/client";
import type { ProductCardData } from "@/features/products/types";

const cardSelect = {
  id: true,
  slug: true,
  title: true,
  price: true,
  discountPrice: true,
  images: true,
  rating: true,
  reviewCount: true,
  stock: true,
  isFeatured: true,
  isNewArrival: true,
  category: { select: { slug: true, name: true } },
} as const;

function toCardData(product: {
  id: string;
  slug: string;
  title: string;
  price: { toNumber: () => number };
  discountPrice: { toNumber: () => number } | null;
  images: unknown;
  rating: { toNumber: () => number };
  reviewCount: number;
  stock: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  category: { slug: string; name: string };
}): ProductCardData {
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    price: product.price.toNumber(),
    discountPrice: product.discountPrice ? product.discountPrice.toNumber() : null,
    images: normalizeStringArray(product.images),
    rating: product.rating.toNumber(),
    reviewCount: product.reviewCount,
    stock: product.stock,
    isFeatured: product.isFeatured,
    isNewArrival: product.isNewArrival,
    category: product.category,
  };
}

export async function getFeaturedProducts(limit = 8): Promise<ProductCardData[]> {
  const products = await prisma.product.findMany({
    where: { status: ProductStatus.ACTIVE, isFeatured: true },
    select: cardSelect,
    take: limit,
    orderBy: { createdAt: "desc" },
  });
  return products.map(toCardData);
}

export async function getNewArrivalProducts(limit = 8): Promise<ProductCardData[]> {
  const products = await prisma.product.findMany({
    where: { status: ProductStatus.ACTIVE, isNewArrival: true },
    select: cardSelect,
    take: limit,
    orderBy: { createdAt: "desc" },
  });
  return products.map(toCardData);
}

export async function getTrendingProducts(limit = 8): Promise<ProductCardData[]> {
  const products = await prisma.product.findMany({
    where: { status: ProductStatus.ACTIVE },
    select: cardSelect,
    take: limit,
    orderBy: { soldCount: "desc" },
  });
  return products.map(toCardData);
}

export async function getOfferProducts(limit = 8): Promise<ProductCardData[]> {
  const products = await prisma.product.findMany({
    where: { status: ProductStatus.ACTIVE, discountPrice: { not: null } },
    select: cardSelect,
    take: limit,
    orderBy: { updatedAt: "desc" },
  });
  return products.map(toCardData);
}

export interface ProductDetail extends ProductCardData {
  description: string;
  sku: string;
  specs: Record<string, string> | null;
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const product = await prisma.product.findUnique({
    where: { slug, status: ProductStatus.ACTIVE },
    select: {
      ...cardSelect,
      description: true,
      sku: true,
      specs: true,
    },
  });

  if (!product) return null;

  return {
    ...toCardData(product),
    description: product.description,
    sku: product.sku,
    specs: (product.specs as Record<string, string> | null) ?? null,
  };
}

export async function getRelatedProducts(
  categorySlug: string,
  excludeProductId: string,
  limit = 4
): Promise<ProductCardData[]> {
  const products = await prisma.product.findMany({
    where: {
      status: ProductStatus.ACTIVE,
      category: { slug: categorySlug },
      id: { not: excludeProductId },
    },
    select: cardSelect,
    take: limit,
    orderBy: { soldCount: "desc" },
  });
  return products.map(toCardData);
}

export type ProductSortOption = "newest" | "price-asc" | "price-desc" | "rating" | "popularity";

interface GetPaginatedProductsOptions {
  page?: number;
  pageSize?: number;
  categorySlug?: string;
  sort?: ProductSortOption;
  filter?: "featured" | "new-arrivals" | "offers";
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  onSaleOnly?: boolean;
}

const SORT_MAP: Record<ProductSortOption, { field: string; order: "asc" | "desc" }> = {
  newest: { field: "createdAt", order: "desc" },
  "price-asc": { field: "price", order: "asc" },
  "price-desc": { field: "price", order: "desc" },
  rating: { field: "rating", order: "desc" },
  popularity: { field: "soldCount", order: "desc" },
};

export async function getPaginatedProducts({
  page = 1,
  pageSize = 12,
  categorySlug,
  sort = "newest",
  filter,
  query,
  minPrice,
  maxPrice,
  minRating,
  inStockOnly,
  onSaleOnly,
}: GetPaginatedProductsOptions) {
  const { field, order } = SORT_MAP[sort] ?? SORT_MAP.newest;

  const where = {
    status: ProductStatus.ACTIVE,
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(filter === "featured" ? { isFeatured: true } : {}),
    ...(filter === "new-arrivals" ? { isNewArrival: true } : {}),
    ...(filter === "offers" ? { discountPrice: { not: null } } : {}),
    ...(onSaleOnly ? { discountPrice: { not: null } } : {}),
    ...(inStockOnly ? { stock: { gt: 0 } } : {}),
    ...(minRating ? { rating: { gte: minRating } } : {}),
    ...((minPrice !== undefined || maxPrice !== undefined)
      ? {
          price: {
            ...(minPrice !== undefined ? { gte: minPrice } : {}),
            ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
          },
        }
      : {}),
    ...(query
      ? {
          title: { contains: query, mode: "insensitive" as const },
        }
      : {}),
  };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      select: cardSelect,
      orderBy: { [field]: order },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    products: products.map(toCardData),
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    page,
  };
}

export async function getCategoriesWithProductCount() {
  const categories = await prisma.category.findMany({
    where: { parentId: null },
    select: {
      id: true,
      slug: true,
      name: true,
      image: true,
      _count: { select: { products: true } },
    },
    orderBy: { name: "asc" },
  });

  return categories.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    image: c.image,
    productCount: c._count.products,
  }));
}
