import { z } from "zod";

export const addressSchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(100),
  phone: z
    .string()
    .min(10, "Enter a valid phone number")
    .max(15, "Enter a valid phone number")
    .regex(/^[0-9+\-\s]+$/, "Enter a valid phone number"),
  line1: z.string().min(5, "Address is required").max(200),
  line2: z.string().max(200).optional().or(z.literal("")),
  city: z.string().min(2, "City is required").max(100),
  state: z.string().min(2, "State is required").max(100),
  pincode: z
    .string()
    .min(4, "Enter a valid pincode")
    .max(10, "Enter a valid pincode")
    .regex(/^[0-9]+$/, "Pincode must be numeric"),
  isDefault: z.boolean().optional(),
});

export type AddressFormValues = z.infer<typeof addressSchema>;

export const checkoutCartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
});

export const placeOrderSchema = z.object({
  addressId: z.string().min(1, "Please select a delivery address"),
  paymentMethod: z.enum(["CARD", "UPI", "COD"]),
  couponCode: z.string().optional(),
  items: z.array(checkoutCartItemSchema).min(1, "Your cart is empty"),
});

export type PlaceOrderValues = z.infer<typeof placeOrderSchema>;
