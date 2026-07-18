import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CheckCircle2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/constants";
import { getOrderForConfirmation } from "@/features/checkout/actions/get-order-confirmation";

export const metadata: Metadata = {
  title: "Order Confirmed",
};

interface CheckoutSuccessPageProps {
  searchParams: Promise<{ orderId?: string }>;
}

export default async function CheckoutSuccessPage({ searchParams }: CheckoutSuccessPageProps) {
  const { orderId } = await searchParams;
  if (!orderId) {
    notFound();
  }

  const user = await requireUser();
  const order = await getOrderForConfirmation(orderId, user.id);

  if (!order) {
    notFound();
  }

  return (
    <div className="container max-w-3xl py-12">
      <div className="flex flex-col items-center gap-3 text-center">
        <CheckCircle2 className="h-14 w-14 text-success" />
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Order Confirmed!</h1>
        <p className="max-w-md text-muted-foreground">
          Thank you for shopping with LocalMart. A confirmation has been added to your
          notifications and your order is being prepared.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-border p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div>
            <p className="text-xs text-muted-foreground">Order Number</p>
            <p className="font-display text-lg font-semibold">{order.orderNumber}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Placed on</p>
            <p className="text-sm font-medium">{formatDate(order.createdAt)}</p>
          </div>
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
            {ORDER_STATUS_LABELS[order.status as OrderStatus]}
          </span>
        </div>

        <div className="flex flex-col gap-4 py-5">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                {item.image && <Image src={item.image} alt={item.title} fill className="object-cover" />}
              </div>
              <div className="flex-1">
                <Link href={`/products/${item.slug}`} className="line-clamp-1 text-sm font-medium hover:text-primary">
                  {item.title}
                </Link>
                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <span className="text-sm font-semibold">
                {formatCurrency(item.priceAtPurchase * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
          <Row label="Subtotal" value={formatCurrency(order.subtotal)} />
          {order.discount > 0 && <Row label="Discount" value={`-${formatCurrency(order.discount)}`} />}
          <Row label="Tax" value={formatCurrency(order.tax)} />
          <Row label="Shipping" value={order.shipping === 0 ? "Free" : formatCurrency(order.shipping)} />
          <div className="flex items-center justify-between border-t border-border pt-2">
            <span className="font-semibold">Total Paid</span>
            <span className="font-display text-lg font-bold">{formatCurrency(order.total)}</span>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-xl bg-muted/50 p-4 text-sm">
          <Truck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p>
            Shipping to <span className="font-medium">{order.address.fullName}</span>,{" "}
            {order.address.line1}, {order.address.city}, {order.address.state} —{" "}
            {order.address.pincode}
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button asChild size="lg">
          <Link href={`/orders/${order.id}`}>Track Order</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/products">Continue Shopping</Link>
        </Button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
