import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { OrderStatusBadge } from "@/features/orders/components/order-status-badge";
import { OrderTracker } from "@/features/orders/components/order-tracker";
import { CancelOrderDialog } from "@/features/orders/components/cancel-order-dialog";
import { ReturnRequestDialog } from "@/features/orders/components/return-request-dialog";
import { InvoiceButton } from "@/features/orders/components/invoice-button";
import { getOrderDetail } from "@/features/orders/actions/queries";
import { requireUser } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PAYMENT_METHODS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Order Details",
};

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

const PAYMENT_LABELS: Record<string, string> = {
  [PAYMENT_METHODS.CARD]: "Credit / Debit Card",
  [PAYMENT_METHODS.UPI]: "UPI",
  [PAYMENT_METHODS.COD]: "Cash on Delivery",
};

const RETURN_WINDOW_DAYS = 7;

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const user = await requireUser();
  const order = await getOrderDetail(id, user.id);

  if (!order) {
    notFound();
  }

  const canCancel = order.status === "PENDING" || order.status === "PROCESSING";
  const daysSinceUpdate = Math.floor((Date.now() - order.updatedAt.getTime()) / (1000 * 60 * 60 * 24));
  const canReturn = order.status === "DELIVERED" && daysSinceUpdate <= RETURN_WINDOW_DAYS;

  return (
    <div className="container max-w-4xl py-10">
      <Breadcrumbs items={[{ label: "Orders", href: "/orders" }, { label: order.orderNumber }]} />

      <div className="mt-4 mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl font-bold tracking-tight">{order.orderNumber}</h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <InvoiceButton orderId={order.id} />
          {canCancel && <CancelOrderDialog orderId={order.id} />}
          {canReturn && <ReturnRequestDialog orderId={order.id} />}
        </div>
      </div>

      <div className="rounded-2xl border border-border p-6">
        <OrderTracker status={order.status} />
      </div>

      {order.cancelReason && (
        <p className="mt-4 rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
          <span className="font-semibold">Cancellation reason:</span> {order.cancelReason}
        </p>
      )}
      {order.returnReason && (
        <p className="mt-4 rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
          <span className="font-semibold">Return reason:</span> {order.returnReason}
        </p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-border p-6">
          <h2 className="mb-4 font-display text-lg font-semibold">Items</h2>
          <div className="flex flex-col gap-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {item.image && <Image src={item.image} alt={item.title} fill className="object-cover" />}
                </div>
                <div className="flex-1">
                  <Link href={`/products/${item.slug}`} className="text-sm font-medium hover:text-primary">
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
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-2xl border border-border p-6">
            <h2 className="mb-3 font-display text-lg font-semibold">Payment Summary</h2>
            <div className="flex flex-col gap-2 text-sm">
              <Row label="Subtotal" value={formatCurrency(order.subtotal)} />
              {order.discount > 0 && (
                <Row label={`Discount${order.couponCode ? ` (${order.couponCode})` : ""}`} value={`-${formatCurrency(order.discount)}`} />
              )}
              <Row label="Tax" value={formatCurrency(order.tax)} />
              <Row label="Shipping" value={order.shipping === 0 ? "Free" : formatCurrency(order.shipping)} />
              <div className="flex items-center justify-between border-t border-border pt-2">
                <span className="font-semibold">Total</span>
                <span className="font-display text-lg font-bold">{formatCurrency(order.total)}</span>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Paid via {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod} ·{" "}
              {order.paymentStatus === "PAID" ? "Paid" : "Payment Pending"}
            </p>
          </div>

          <div className="rounded-2xl border border-border p-6">
            <h2 className="mb-3 font-display text-lg font-semibold">Shipping Address</h2>
            <p className="text-sm font-medium">{order.address.fullName}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {order.address.line1}
              {order.address.line2 ? `, ${order.address.line2}` : ""}, {order.address.city},{" "}
              {order.address.state} — {order.address.pincode}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Phone: {order.address.phone}</p>
          </div>
        </div>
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
