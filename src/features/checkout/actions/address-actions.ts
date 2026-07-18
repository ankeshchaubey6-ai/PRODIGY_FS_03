"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { addressSchema, type AddressFormValues } from "@/features/checkout/schemas/checkout-schema";
import type { Address } from "@prisma/client";

export async function getUserAddresses() {
  const user = await requireUser();

  return prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
}

interface CreateAddressResult {
  success: boolean;
  message: string;
  address?: Address;
}

export async function createAddress(values: AddressFormValues): Promise<CreateAddressResult> {
  const user = await requireUser();

  const parsed = addressSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid address details." };
  }

  const data = parsed.data;

  if (data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: user.id },
      data: { isDefault: false },
    });
  }

  const existingCount = await prisma.address.count({ where: { userId: user.id } });

  const address = await prisma.address.create({
    data: {
      userId: user.id,
      fullName: data.fullName,
      phone: data.phone,
      line1: data.line1,
      line2: data.line2 || null,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      isDefault: data.isDefault ?? existingCount === 0,
    },
  });

  revalidatePath("/checkout");
  revalidatePath("/profile");

  return { success: true, message: "Address saved.", address };
}
