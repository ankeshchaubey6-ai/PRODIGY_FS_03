import type { Metadata } from "next";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { SortDropdown } from "@/features/products/components/sort-dropdown";
import { FilterSidebar } from "@/features/products/components/filter-sidebar";
import {
  getPaginatedProducts,
  type ProductSortOption,
} from "@/features/products/actions/queries";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Shop All Products",
  description: "Browse the full LocalMart catalog — electronics, groceries, fashion, and more.",
};

interface ProductsPageProps {
  searchParams: Promise<{
    page?: string;
    sort?: string;
    filter?: string;
    category?: string;
    q?: string;
    minPrice?: string;
    maxPrice?: string;
    minRating?: string;
    inStock?: string;
    onSale?: string;
  }>;
}

const FILTER_TITLES: Record<string, string> = {
  featured: "Featured Products",
  "new-arrivals": "New Arrivals",
  offers: "Today's Offers",
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const sort = (params.sort as ProductSortOption) || "newest";
  const filter = params.filter as "featured" | "new-arrivals" | "offers" | undefined;

  const { products, totalPages, total } = await getPaginatedProducts({
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    sort,
    filter,
    categorySlug: params.category,
    query: params.q,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    minRating: params.minRating ? Number(params.minRating) : undefined,
    inStockOnly: params.inStock === "1",
    onSaleOnly: params.onSale === "1",
  });

  const heading = params.q
    ? `Search results for "${params.q}"`
    : filter
      ? FILTER_TITLES[filter] ?? "Shop All Products"
      : "Shop All Products";

  function buildHref(targetPage: number) {
    const next = new URLSearchParams();
    if (params.sort) next.set("sort", params.sort);
    if (params.filter) next.set("filter", params.filter);
    if (params.category) next.set("category", params.category);
    if (params.q) next.set("q", params.q);
    if (params.minPrice) next.set("minPrice", params.minPrice);
    if (params.maxPrice) next.set("maxPrice", params.maxPrice);
    if (params.minRating) next.set("minRating", params.minRating);
    if (params.inStock) next.set("inStock", params.inStock);
    if (params.onSale) next.set("onSale", params.onSale);
    if (targetPage > 1) next.set("page", String(targetPage));
    const query = next.toString();
    return query ? `/products?${query}` : "/products";
  }

  return (
    <div className="container py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">{heading}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{total} products found</p>
        </div>
        <SortDropdown />
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <FilterSidebar />

        <div className="flex-1">
          {products.length === 0 ? (
            <EmptyState
              title="No products found"
              description="Try adjusting your filters or check back later for new stock."
              actionLabel="Browse all products"
              actionHref="/products"
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination currentPage={page} totalPages={totalPages} buildHref={buildHref} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
