import { z } from "zod";

export const specEntrySchema = z.object({
  key: z.string().min(1, "Key required"),
  value: z.string().min(1, "Value required"),
});

export const productFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  description: z.string().min(20, "Description must be at least 20 characters").max(5000),
  price: z.coerce.number().positive("Price must be greater than 0"),
  discountPrice: z.coerce.number().nonnegative().optional().or(z.literal("")),
  sku: z.string().min(3, "SKU must be at least 3 characters").max(50),
  stock: z.coerce.number().int().nonnegative("Stock can't be negative"),
  categoryId: z.string().min(1, "Please select a category"),
  images: z.array(z.string().url()).min(1, "Add at least one product image"),
  specs: z.array(specEntrySchema).optional().default([]),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  isFeatured: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(false),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const bulkStockUpdateSchema = z.object({
  rows: z
    .array(
      z.object({
        sku: z.string().min(1),
        stock: z.number().int().nonnegative(),
      })
    )
    .min(1, "Add at least one row"),
});

export type BulkStockUpdateValues = z.infer<typeof bulkStockUpdateSchema>;
