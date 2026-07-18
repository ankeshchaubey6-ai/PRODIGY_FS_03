"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { normalizeStringArray } from "@/lib/prisma-array";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { ProductStatus } from "@prisma/client";
import type { ProductCardData } from "@/features/products/types";

interface ToggleWishlistResult {
  success: boolean;
  inWishlist: boolean;
  message?: string;
}

export async function toggleWishlist(productId: string): Promise<ToggleWishlistResult> {
  const user = await getCurrentUser();

  if (!user) {
    return { success: false, inWishlist: false, message: "Please sign in to use your wishlist." };
  }

  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
  });

  if (existing) {
    await prisma.wishlist.delete({ where: { id: existing.id } });
    revalidatePath("/wishlist");
    return { success: true, inWishlist: false };
  }

  await prisma.wishlist.create({ data: { userId: user.id, productId } });
  revalidatePath("/wishlist");
  return { success: true, inWishlist: true };
}

export async function getIsWishlisted(productId: string): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
    select: { id: true },
  });

  return !!existing;
}

export async function getUserWishlist(): Promise<ProductCardData[]> {
  const user = await requireUser();

  const wishlistItems = await prisma.wishlist.findMany({
    where: { userId: user.id, product: { status: ProductStatus.ACTIVE } },
    orderBy: { createdAt: "desc" },
    select: {
      product: {
        select: {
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
        },
      },
    },
  });

  return wishlistItems.map(({ product }) => ({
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
  }));
}
