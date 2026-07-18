"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

interface AdjustStockResult {
  success: boolean;
  message: string;
}

const VALID_REASONS = ["RESTOCK", "ADJUSTMENT", "DAMAGED"] as const;
type AdjustReason = (typeof VALID_REASONS)[number];

export async function adjustStock(
  productId: string,
  change: number,
  reason: AdjustReason,
  note?: string
): Promise<AdjustStockResult> {
  const user = await requireAdmin();

  if (change === 0) {
    return { success: false, message: "Enter a non-zero quantity." };
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return { success: false, message: "Product not found." };
  }

  const newStock = product.stock + change;
  if (newStock < 0) {
    return { success: false, message: "Stock can't go below zero." };
  }

  await prisma.$transaction([
    prisma.product.update({ where: { id: productId }, data: { stock: newStock } }),
    prisma.inventoryLog.create({
      data: {
        productId,
        change,
        reason,
        note: note?.trim() || null,
        actorId: user.id,
      },
    }),
  ]);

  revalidatePath("/admin/inventory");
  revalidatePath("/admin/products");

  return { success: true, message: `Stock ${change > 0 ? "increased" : "decreased"} successfully.` };
}
