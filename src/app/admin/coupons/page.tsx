import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CouponsTable } from "@/features/admin-coupons/components/coupons-table";
import { getAdminCoupons } from "@/features/admin-coupons/actions/queries";

export const metadata: Metadata = {
  title: "Manage Coupons",
};

export default async function AdminCouponsPage() {
  const coupons = await getAdminCoupons();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Coupons</h1>
          <p className="mt-1 text-sm text-muted-foreground">{coupons.length} coupons created</p>
        </div>
        <Button asChild>
          <Link href="/admin/coupons/new">
            <Plus className="h-4 w-4" />
            Add Coupon
          </Link>
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-card">
        <CouponsTable coupons={coupons} />
      </div>
    </div>
  );
}
