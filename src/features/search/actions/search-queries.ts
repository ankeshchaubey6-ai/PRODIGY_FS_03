import { prisma } from "@/lib/prisma";
import { normalizeStringArray } from "@/lib/prisma-array";
import { ProductStatus } from "@prisma/client";

export interface SearchSuggestion {
  id: string;
  slug: string;
  title: string;
  image: string | null;
  price: number;
  discountPrice: number | null;
  categoryName: string;
}

export async function searchProductSuggestions(query: string, limit = 6): Promise<SearchSuggestion[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const products = await prisma.product.findMany({
    where: {
      status: ProductStatus.ACTIVE,
      title: { contains: trimmed },
    },
    select: {
      id: true,
      slug: true,
      title: true,
      images: true,
      price: true,
      discountPrice: true,
      category: { select: { name: true } },
    },
    take: limit,
    orderBy: { soldCount: "desc" },
  });

  return products.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    image: normalizeStringArray(p.images)[0] ?? null,
    price: p.price.toNumber(),
    discountPrice: p.discountPrice ? p.discountPrice.toNumber() : null,
    categoryName: p.category.name,
  }));
}
