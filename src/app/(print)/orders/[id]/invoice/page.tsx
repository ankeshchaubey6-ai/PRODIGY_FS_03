import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOrderDetail } from "@/features/orders/actions/queries";
import { requireUser } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import { PrintInvoiceButton } from "@/features/orders/components/print-invoice-button";

export const metadata: Metadata = {
  title: "Invoice",
};

interface InvoicePageProps {
  params: Promise<{ id: string }>;
}

export default async function InvoicePage({ params }: InvoicePageProps) {
  const { id } = await params;
  const user = await requireUser();
  const order = await getOrderDetail(id, user.id);

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex justify-end print:hidden">
        <PrintInvoiceButton />
      </div>

      <div className="rounded-2xl border border-border p-8">
        <div className="flex items-start justify-between border-b border-border pb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-primary">{APP_NAME}</h1>
            <p className="mt-1 text-sm text-muted-foreground">Tax Invoice</p>
          </div>
          <div className="text-right text-sm">
            <p className="font-semibold">{order.orderNumber}</p>
            <p className="text-muted-foreground">{formatDate(order.createdAt)}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 py-6 text-sm">
          <div>
            <p className="mb-1 font-semibold text-muted-foreground">Billed To</p>
            <p className="font-medium">{order.address.fullName}</p>
            <p className="text-muted-foreground">
              {order.address.line1}
              {order.address.line2 ? `, ${order.address.line2}` : ""}
            </p>
            <p className="text-muted-foreground">
              {order.address.city}, {order.address.state} — {order.address.pincode}
            </p>
            <p className="text-muted-foreground">Phone: {order.address.phone}</p>
          </div>
          <div>
            <p className="mb-1 font-semibold text-muted-foreground">Payment Details</p>
            <p className="text-muted-foreground">Method: {order.paymentMethod}</p>
            <p className="text-muted-foreground">Status: {order.paymentStatus}</p>
            {order.couponCode && <p className="text-muted-foreground">Coupon: {order.couponCode}</p>}
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-border text-left text-muted-foreground">
              <th className="py-2 font-medium">Item</th>
              <th className="py-2 text-center font-medium">Qty</th>
              <th className="py-2 text-right font-medium">Price</th>
              <th className="py-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b border-border">
                <td className="py-3">{item.title}</td>
                <td className="py-3 text-center">{item.quantity}</td>
                <td className="py-3 text-right">{formatCurrency(item.priceAtPurchase)}</td>
                <td className="py-3 text-right font-medium">
                  {formatCurrency(item.priceAtPurchase * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex justify-end">
          <div className="flex w-64 flex-col gap-2 text-sm">
            <Row label="Subtotal" value={formatCurrency(order.subtotal)} />
            {order.discount > 0 && <Row label="Discount" value={`-${formatCurrency(order.discount)}`} />}
            <Row label="Tax" value={formatCurrency(order.tax)} />
            <Row label="Shipping" value={order.shipping === 0 ? "Free" : formatCurrency(order.shipping)} />
            <div className="flex items-center justify-between border-t border-border pt-2">
              <span className="font-semibold">Total</span>
              <span className="font-display text-lg font-bold">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Thank you for shopping with {APP_NAME}. For support, contact support@localmart.com.
        </p>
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
