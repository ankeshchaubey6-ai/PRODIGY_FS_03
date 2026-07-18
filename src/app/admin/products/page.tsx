import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { ProductsTable } from "@/features/admin-products/components/products-table";
import { AdminProductSearch } from "@/features/admin-products/components/admin-product-search";
import { getAdminProducts } from "@/features/admin-products/actions/queries";

export const metadata: Metadata = {
  title: "Manage Products",
};

interface AdminProductsPageProps {
  searchParams: Promise<{ page?: string; search?: string }>;
}

export default async function AdminProductsPage({ searchParams }: AdminProductsPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const { products, total, totalPages } = await getAdminProducts({ page, search: params.search });

  function buildHref(targetPage: number) {
    const next = new URLSearchParams();
    if (params.search) next.set("search", params.search);
    if (targetPage > 1) next.set("page", String(targetPage));
    const query = next.toString();
    return query ? `/admin/products?${query}` : "/admin/products";
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">{total} products in your catalog</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/products/bulk-update">
              <Layers className="h-4 w-4" />
              Bulk Update
            </Link>
          </Button>
          <Button asChild>
            <Link href="/admin/products/new">
              <Plus className="h-4 w-4" />
              Add Product
            </Link>
          </Button>
        </div>
      </div>

      <AdminProductSearch />

      <div className="rounded-2xl border border-border bg-card">
        <ProductsTable products={products} />
      </div>

      <Pagination currentPage={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
