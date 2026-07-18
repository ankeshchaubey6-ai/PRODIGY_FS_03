import type { Metadata } from "next";
import { Suspense } from "react";
import { IndianRupee, ShoppingCart, Package, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/features/admin-dashboard/components/stat-card";
import { SalesChart } from "@/features/admin-dashboard/components/sales-chart";
import { TopProductsTable } from "@/features/admin-dashboard/components/top-products-table";
import { RecentOrdersTable } from "@/features/admin-dashboard/components/recent-orders-table";
import {
  getDashboardStats,
  getSalesChartData,
  getTopSellingProducts,
  getRecentOrders,
} from "@/features/admin-dashboard/actions/queries";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default function AdminDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          An overview of your store&apos;s performance.
        </p>
      </div>

      <Suspense fallback={<StatsSkeleton />}>
        <StatsRow />
      </Suspense>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-4 font-display text-lg font-semibold">Sales (Last 14 Days)</h2>
          <Suspense fallback={<Skeleton className="h-72 w-full" />}>
            <SalesChartSection />
          </Suspense>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-4 font-display text-lg font-semibold">Top Selling Products</h2>
          <Suspense fallback={<Skeleton className="h-72 w-full" />}>
            <TopProductsSection />
          </Suspense>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <h2 className="mb-4 font-display text-lg font-semibold">Recent Orders</h2>
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <RecentOrdersSection />
        </Suspense>
      </div>
    </div>
  );
}

async function StatsRow() {
  const stats = await getDashboardStats();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        icon={IndianRupee}
        label="Total Revenue"
        value={formatCurrency(stats.totalRevenue)}
        changePercent={stats.revenueChangePercent}
      />
      <StatCard
        icon={ShoppingCart}
        label="Total Orders"
        value={stats.totalOrders.toString()}
        changePercent={stats.ordersChangePercent}
      />
      <StatCard icon={Package} label="Total Products" value={stats.totalProducts.toString()} />
      <StatCard icon={Users} label="Total Customers" value={stats.totalCustomers.toString()} />
    </div>
  );
}

async function SalesChartSection() {
  const data = await getSalesChartData(14);
  return <SalesChart data={data} />;
}

async function TopProductsSection() {
  const products = await getTopSellingProducts(5);
  return <TopProductsTable products={products} />;
}

async function RecentOrdersSection() {
  const orders = await getRecentOrders(8);
  return <RecentOrdersTable orders={orders} />;
}

function StatsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-28 w-full rounded-2xl" />
      ))}
    </div>
  );
}
