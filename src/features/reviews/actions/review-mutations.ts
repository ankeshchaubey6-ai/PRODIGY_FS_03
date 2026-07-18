"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { reviewSchema, type ReviewFormValues } from "@/features/reviews/schemas/review-schema";

interface ReviewActionResult {
  success: boolean;
  message: string;
}

export async function hasUserPurchasedProduct(userId: string, productId: string): Promise<boolean> {
  const orderItem = await prisma.orderItem.findFirst({
    where: {
      productId,
      order: {
        userId,
        status: { in: ["DELIVERED", "SHIPPED", "PROCESSING"] },
      },
    },
    select: { id: true },
  });

  return !!orderItem;
}

export async function hasUserReviewedProduct(userId: string, productId: string): Promise<boolean> {
  const review = await prisma.review.findUnique({
    where: { productId_userId: { productId, userId } },
    select: { id: true },
  });

  return !!review;
}

export async function createReview(values: ReviewFormValues): Promise<ReviewActionResult> {
  const user = await requireUser();

  const parsed = reviewSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid review." };
  }

  const { productId, rating, comment } = parsed.data;

  const hasPurchased = await hasUserPurchasedProduct(user.id, productId);
  if (!hasPurchased) {
    return { success: false, message: "Only customers who've purchased this product can review it." };
  }

  const alreadyReviewed = await hasUserReviewedProduct(user.id, productId);
  if (alreadyReviewed) {
    return { success: false, message: "You've already reviewed this product." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.review.create({
        data: { productId, userId: user.id, rating, comment, images: [] },
      });

      const aggregate = await tx.review.aggregate({
        where: { productId },
        _avg: { rating: true },
        _count: { rating: true },
      });

      await tx.product.update({
        where: { id: productId },
        data: {
          rating: aggregate._avg.rating ?? 0,
          reviewCount: aggregate._count.rating,
        },
      });
    });
  } catch (error) {
    console.error("Failed to submit review:", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }

  revalidatePath(`/products`);

  return { success: true, message: "Thank you! Your review has been posted." };
}
