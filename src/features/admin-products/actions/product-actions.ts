"use server";

import { revalidatePath } from "next/cache";
import slugify from "slugify";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  productFormSchema,
  bulkStockUpdateSchema,
  type ProductFormValues,
  type BulkStockUpdateValues,
} from "@/features/admin-products/schemas/product-schema";

interface ActionResult {
  success: boolean;
  message: string;
  productId?: string;
}

async function generateUniqueSlug(title: string, excludeId?: string): Promise<string> {
  const base = slugify(title, { lower: true, strict: true });
  let slug = base;
  let suffix = 1;

  while (
    await prisma.product.findFirst({
      where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

export async function createProduct(values: ProductFormValues): Promise<ActionResult> {
  await requireAdmin();

  const parsed = productFormSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid product data." };
  }
  const data = parsed.data;

  const existingSku = await prisma.product.findUnique({ where: { sku: data.sku } });
  if (existingSku) {
    return { success: false, message: "A product with this SKU already exists." };
  }

  const slug = await generateUniqueSlug(data.title);
  const specsObject = Object.fromEntries(data.specs.map((s) => [s.key, s.value]));

  const product = await prisma.product.create({
    data: {
      slug,
      title: data.title,
      description: data.description,
      price: data.price,
      discountPrice: data.discountPrice === "" ? null : data.discountPrice,
      sku: data.sku,
      stock: data.stock,
      images: data.images,
      specs: specsObject,
      status: data.status,
      isFeatured: data.isFeatured,
      isNewArrival: data.isNewArrival,
      categoryId: data.categoryId,
    },
  });

  if (data.stock > 0) {
    await prisma.inventoryLog.create({
      data: { productId: product.id, change: data.stock, reason: "RESTOCK", note: "Initial stock" },
    });
  }

  revalidatePath("/admin/products");
  revalidatePath("/products");

  return { success: true, message: "Product created successfully.", productId: product.id };
}

export async function updateProduct(productId: string, values: ProductFormValues): Promise<ActionResult> {
  await requireAdmin();

  const parsed = productFormSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid product data." };
  }
  const data = parsed.data;

  const existing = await prisma.product.findUnique({ where: { id: productId } });
  if (!existing) {
    return { success: false, message: "Product not found." };
  }

  const skuOwner = await prisma.product.findUnique({ where: { sku: data.sku } });
  if (skuOwner && skuOwner.id !== productId) {
    return { success: false, message: "Another product already uses this SKU." };
  }

  const slug = existing.title === data.title ? existing.slug : await generateUniqueSlug(data.title, productId);
  const specsObject = Object.fromEntries(data.specs.map((s) => [s.key, s.value]));
  const stockDelta = data.stock - existing.stock;

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id: productId },
      data: {
        slug,
        title: data.title,
        description: data.description,
        price: data.price,
        discountPrice: data.discountPrice === "" ? null : data.discountPrice,
        sku: data.sku,
        stock: data.stock,
        images: data.images,
        specs: specsObject,
        status: data.status,
        isFeatured: data.isFeatured,
        isNewArrival: data.isNewArrival,
        categoryId: data.categoryId,
      },
    });

    if (stockDelta !== 0) {
      await tx.inventoryLog.create({
        data: {
          productId,
          change: stockDelta,
          reason: "ADJUSTMENT",
          note: "Manual edit via product form",
        },
      });
    }
  });

  revalidatePath("/admin/products");
  revalidatePath(`/products/${slug}`);
  revalidatePath("/products");

  return { success: true, message: "Product updated successfully.", productId };
}

export async function deleteProduct(productId: string): Promise<ActionResult> {
  await requireAdmin();

  const orderItemCount = await prisma.orderItem.count({ where: { productId } });
  if (orderItemCount > 0) {
    // Preserve order history integrity — archive instead of hard-deleting.
    await prisma.product.update({ where: { id: productId }, data: { status: "ARCHIVED" } });
    revalidatePath("/admin/products");
    return { success: true, message: "Product has existing orders, so it was archived instead of deleted." };
  }

  await prisma.product.delete({ where: { id: productId } });
  revalidatePath("/admin/products");
  revalidatePath("/products");

  return { success: true, message: "Product deleted successfully." };
}

export async function bulkUpdateStock(values: BulkStockUpdateValues): Promise<ActionResult> {
  await requireAdmin();

  const parsed = bulkStockUpdateSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid bulk update data." };
  }

  let updatedCount = 0;
  const notFoundSkus: string[] = [];

  for (const row of parsed.data.rows) {
    const product = await prisma.product.findUnique({ where: { sku: row.sku } });
    if (!product) {
      notFoundSkus.push(row.sku);
      continue;
    }

    const delta = row.stock - product.stock;
    await prisma.$transaction([
      prisma.product.update({ where: { id: product.id }, data: { stock: row.stock } }),
      prisma.inventoryLog.create({
        data: {
          productId: product.id,
          change: delta,
          reason: "ADJUSTMENT",
          note: "Bulk stock update",
        },
      }),
    ]);
    updatedCount += 1;
  }

  revalidatePath("/admin/products");
  revalidatePath("/admin/inventory");

  const message =
    notFoundSkus.length > 0
      ? `Updated ${updatedCount} products. SKUs not found: ${notFoundSkus.join(", ")}`
      : `Updated ${updatedCount} products successfully.`;

  return { success: notFoundSkus.length === 0, message };
}
