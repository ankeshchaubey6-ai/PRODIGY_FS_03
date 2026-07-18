import { z } from "zod";

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1, "Please select a rating").max(5),
  comment: z
    .string()
    .min(10, "Please write at least 10 characters")
    .max(1000, "Review is too long"),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;
