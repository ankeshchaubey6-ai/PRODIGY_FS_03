import type { Metadata } from "next";
import { CheckoutClient } from "@/features/checkout/components/checkout-client";
import { getUserAddresses } from "@/features/checkout/actions/address-actions";

export const metadata: Metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const addresses = await getUserAddresses();

  return <CheckoutClient addresses={addresses} />;
}
