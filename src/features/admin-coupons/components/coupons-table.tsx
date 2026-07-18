import Link from "next/link";
import { Pencil } from "lucide-react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { DeleteCouponDialog } from "@/features/admin-coupons/components/delete-coupon-dialog";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { AdminCouponRow } from "@/features/admin-coupons/actions/queries";

export function CouponsTable({ coupons }: { coupons: AdminCouponRow[] }) {
  if (coupons.length === 0) {
    return (
      <EmptyState
        title="No coupons yet"
        description="Create your first discount code."
        actionLabel="Add Coupon"
        actionHref="/admin/coupons/new"
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Code</TableHead>
          <TableHead>Discount</TableHead>
          <TableHead>Min Order</TableHead>
          <TableHead>Usage</TableHead>
          <TableHead>Expires</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {coupons.map((coupon) => {
          const isExpired = coupon.expiresAt ? coupon.expiresAt < new Date() : false;
          return (
            <TableRow key={coupon.id}>
              <TableCell className="font-mono text-sm font-semibold">{coupon.code}</TableCell>
              <TableCell className="text-sm">
                {coupon.type === "PERCENT" ? `${coupon.value}%` : formatCurrency(coupon.value)}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {formatCurrency(coupon.minOrderValue)}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {coupon.usedCount}
                {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ""}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {coupon.expiresAt ? formatDate(coupon.expiresAt) : "Never"}
              </TableCell>
              <TableCell>
                {isExpired ? (
                  <Badge variant="destructive">Expired</Badge>
                ) : (
                  <Badge variant={coupon.isActive ? "success" : "secondary"}>
                    {coupon.isActive ? "Active" : "Inactive"}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button asChild variant="ghost" size="icon" aria-label="Edit coupon">
                    <Link href={`/admin/coupons/${coupon.id}`}>
                      <Pencil className="h-4 w-4" />
                    </Link>
                  </Button>
                  <DeleteCouponDialog couponId={coupon.id} code={coupon.code} />
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
