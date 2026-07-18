import { z } from "zod";

export const couponFormSchema = z.object({
  code: z
    .string()
    .min(3, "Code must be at least 3 characters")
    .max(30, "Code is too long")
    .regex(/^[A-Za-z0-9]+$/, "Code can only contain letters and numbers"),
  type: z.enum(["PERCENT", "FLAT"]),
  value: z.coerce.number().positive("Value must be greater than 0"),
  minOrderValue: z.coerce.number().nonnegative().default(0),
  usageLimit: z.coerce.number().int().positive().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
  expiresAt: z.string().optional().or(z.literal("")),
});

export type CouponFormValues = z.infer<typeof couponFormSchema>;
