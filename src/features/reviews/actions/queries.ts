import { prisma } from "@/lib/prisma";
import { normalizeStringArray } from "@/lib/prisma-array";

export interface ReviewListItem {
  id: string;
  rating: number;
  comment: string;
  images: string[];
  createdAt: Date;
  user: {
    name: string | null;
    imageUrl: string | null;
  };
}

export async function getProductReviews(productId: string, limit = 10): Promise<ReviewListItem[]> {
  const reviews = await prisma.review.findMany({
    where: { productId },
    select: {
      id: true,
      rating: true,
      comment: true,
      images: true,
      createdAt: true,
      user: { select: { name: true, imageUrl: true } },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return reviews.map((review) => ({
    id: review.id,
    rating: review.rating,
    comment: review.comment,
    images: normalizeStringArray(review.images),
    createdAt: review.createdAt,
    user: review.user,
  }));
}

export async function getReviewDistribution(productId: string) {
  const reviews = await prisma.review.groupBy({
    by: ["rating"],
    where: { productId },
    _count: { rating: true },
  });

  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of reviews) {
    if (r.rating >= 1 && r.rating <= 5) {
      distribution[r.rating as 1 | 2 | 3 | 4 | 5] = r._count.rating;
    }
  }
  return distribution;
}
