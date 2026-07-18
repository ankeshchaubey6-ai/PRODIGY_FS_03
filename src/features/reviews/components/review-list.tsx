import Image from "next/image";
import { Star } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { EmptyState } from "@/components/shared/empty-state";
import type { ReviewListItem } from "@/features/reviews/actions/queries";

interface ReviewSummaryProps {
  rating: number;
  reviewCount: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export function ReviewSummary({ rating, reviewCount, distribution }: ReviewSummaryProps) {
  return (
    <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
      <div className="flex flex-col items-center justify-center gap-1 sm:w-32">
        <span className="font-display text-4xl font-bold">{rating.toFixed(1)}</span>
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={
                i < Math.round(rating)
                  ? "h-4 w-4 fill-warning text-warning"
                  : "h-4 w-4 fill-muted text-muted"
              }
            />
          ))}
        </div>
        <span className="text-xs text-muted-foreground">{reviewCount} reviews</span>
      </div>

      <div className="flex flex-col gap-1.5">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = distribution[star as 1 | 2 | 3 | 4 | 5];
          const percent = reviewCount > 0 ? Math.round((count / reviewCount) * 100) : 0;
          return (
            <div key={star} className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="w-8 shrink-0">{star} star</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-warning" style={{ width: `${percent}%` }} />
              </div>
              <span className="w-8 shrink-0 text-right">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ReviewList({ reviews }: { reviews: ReviewListItem[] }) {
  if (reviews.length === 0) {
    return (
      <EmptyState
        title="No reviews yet"
        description="Be the first to review this product once you've purchased it."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {reviews.map((review) => (
        <div key={review.id} className="flex gap-4 border-b border-border pb-6 last:border-none">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted">
            {review.user.imageUrl ? (
              <Image src={review.user.imageUrl} alt={review.user.name ?? "Reviewer"} fill className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-xs font-semibold text-muted-foreground">
                {(review.user.name ?? "U").charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold">{review.user.name ?? "Anonymous"}</p>
                <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">
                  Verified Purchase
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
            </div>
            <div className="mt-1 flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={
                    i < review.rating
                      ? "h-3.5 w-3.5 fill-warning text-warning"
                      : "h-3.5 w-3.5 fill-muted text-muted"
                  }
                />
              ))}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{review.comment}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
