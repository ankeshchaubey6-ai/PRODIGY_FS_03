import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { OrderStatusBadge } from "@/features/orders/components/order-status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { OrderListItem } from "@/features/orders/actions/queries";

export function OrderListCard({ order }: { order: OrderListItem }) {
  return (
    <Link
      href={`/orders/${order.id}`}
      className="flex items-center gap-4 rounded-2xl border border-border p-4 transition-shadow hover:shadow-md sm:p-5"
    >
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">
        {order.thumbnail && <Image src={order.thumbnail} alt="Order item" fill className="object-cover" />}
      </div>

      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold">{order.orderNumber}</p>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {order.itemCount} {order.itemCount === 1 ? "item" : "items"} · Placed on{" "}
          {formatDate(order.createdAt)}
        </p>
      </div>

      <div className="text-right">
        <p className="font-display text-lg font-bold">{formatCurrency(order.total)}</p>
      </div>

      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}
