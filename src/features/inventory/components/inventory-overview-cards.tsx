import { Boxes, AlertTriangle, PackageX, IndianRupee } from "lucide-react";
import { StatCard } from "@/features/admin-dashboard/components/stat-card";
import { formatCurrency } from "@/lib/utils";
import type { InventoryOverview } from "@/features/inventory/actions/queries";

export function InventoryOverviewCards({ overview }: { overview: InventoryOverview }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard icon={Boxes} label="Total Products" value={overview.totalProducts.toString()} />
      <StatCard icon={AlertTriangle} label="Low Stock" value={overview.lowStockCount.toString()} />
      <StatCard icon={PackageX} label="Out of Stock" value={overview.outOfStockCount.toString()} />
      <StatCard icon={IndianRupee} label="Stock Value" value={formatCurrency(overview.totalStockValue)} />
    </div>
  );
}
