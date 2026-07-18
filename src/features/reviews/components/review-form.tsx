"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { StarRatingInput } from "@/features/reviews/components/star-rating-input";
import { createReview } from "@/features/reviews/actions/review-mutations";
import { reviewSchema } from "@/features/reviews/schemas/review-schema";

interface ReviewFormProps {
  productId: string;
}

export function ReviewForm({ productId }: ReviewFormProps) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const parsed = reviewSchema.safeParse({ productId, rating, comment });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please complete the review form.");
      return;
    }

    setLoading(true);
    const result = await createReview(parsed.data);
    setLoading(false);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    setSubmitted(true);
    router.refresh();
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success">
        Your review has been posted. Thank you for the feedback!
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-border p-5">
      <h3 className="font-display text-base font-semibold">Write a Review</h3>

      <div className="flex flex-col gap-1.5">
        <Label>Your Rating</Label>
        <StarRatingInput value={rating} onChange={setRating} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Your Review</Label>
        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share details about your experience with this product…"
        />
      </div>

      <Button type="submit" disabled={loading} className="self-start">
        {loading ? "Submitting…" : "Submit Review"}
      </Button>
    </form>
  );
}
