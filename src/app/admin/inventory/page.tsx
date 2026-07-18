import type { Metadata } from "next";
import Link from "next/link";
import { Pagination } from "@/components/ui/pagination";
import { InventoryOverviewCards } from "@/features/inventory/components/inventory-overview-cards";
import { InventoryTable } from "@/features/inventory/components/inventory-table";
import { InventoryLogTable } from "@/features/inventory/components/inventory-log-table";
import {
  getInventoryOverview,
  getInventoryProducts,
  getInventoryLogs,
} from "@/features/inventory/actions/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Inventory Management",
};

interface InventoryPageProps {
  searchParams: Promise<{ page?: string; filter?: string }>;
}

const FILTERS = [
  { value: "all", label: "All Products" },
  { value: "low-stock", label: "Low Stock" },
  { value: "out-of-stock", label: "Out of Stock" },
] as const;

export default async function InventoryPage({ searchParams }: InventoryPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const filter = (params.filter as "all" | "low-stock" | "out-of-stock") || "all";

  const [overview, { products, totalPages }, logs] = await Promise.all([
    getInventoryOverview(),
    getInventoryProducts({ page, filter }),
    getInventoryLogs(10),
  ]);

  function buildHref(targetPage: number) {
    const next = new URLSearchParams();
    if (filter !== "all") next.set("filter", filter);
    if (targetPage > 1) next.set("page", String(targetPage));
    const query = next.toString();
    return query ? `/admin/inventory?${query}` : "/admin/inventory";
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Inventory Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor stock levels and adjust quantities as needed.
        </p>
      </div>

      <InventoryOverviewCards overview={overview} />

      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-4 flex gap-2">
          {FILTERS.map((f) => (
            <Link
              key={f.value}
              href={f.value === "all" ? "/admin/inventory" : `/admin/inventory?filter=${f.value}`}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                filter === f.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-accent"
              )}
            >
              {f.label}
            </Link>
          ))}
        </div>

        <InventoryTable products={products} />
        <Pagination currentPage={page} totalPages={totalPages} buildHref={buildHref} />
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <h2 className="mb-4 font-display text-lg font-semibold">Recent Stock Changes</h2>
        <InventoryLogTable logs={logs} />
      </div>
    </div>
  );
}
