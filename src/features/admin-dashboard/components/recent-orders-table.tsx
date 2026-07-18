import Link from "next/link";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { OrderStatusBadge } from "@/features/orders/components/order-status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { RecentOrderRow } from "@/features/admin-dashboard/actions/queries";
import type { OrderStatus } from "@/lib/constants";

export function RecentOrdersTable({ orders }: { orders: RecentOrderRow[] }) {
  if (orders.length === 0) {
    return <EmptyState title="No orders yet" description="New orders will show up here." />;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Date</TableHead>
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell>
              <Link href={`/admin/orders/${order.id}`} className="text-sm font-medium hover:text-primary">
                {order.orderNumber}
              </Link>
            </TableCell>
            <TableCell>
              <p className="text-sm">{order.customerName ?? "—"}</p>
              <p className="text-xs text-muted-foreground">{order.customerEmail}</p>
            </TableCell>
            <TableCell>
              <OrderStatusBadge status={order.status as OrderStatus} />
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
            <TableCell className="text-right text-sm font-semibold">{formatCurrency(order.total)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
