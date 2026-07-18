import type { Metadata } from "next";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { SortDropdown } from "@/features/products/components/sort-dropdown";
import { FilterSidebar } from "@/features/products/components/filter-sidebar";
import { getPaginatedProducts, type ProductSortOption } from "@/features/products/actions/queries";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Search",
};

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
    sort?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    minRating?: string;
    inStock?: string;
    onSale?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const page = Math.max(1, Number(params.page) || 1);
  const sort = (params.sort as ProductSortOption) || "newest";

  const { products, total, totalPages } = query
    ? await getPaginatedProducts({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        sort,
        query,
        categorySlug: params.category,
        minPrice: params.minPrice ? Number(params.minPrice) : undefined,
        maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
        minRating: params.minRating ? Number(params.minRating) : undefined,
        inStockOnly: params.inStock === "1",
        onSaleOnly: params.onSale === "1",
      })
    : { products: [], total: 0, totalPages: 1 };

  function buildHref(targetPage: number) {
    const next = new URLSearchParams();
    if (params.q) next.set("q", params.q);
    if (params.sort) next.set("sort", params.sort);
    if (params.category) next.set("category", params.category);
    if (params.minPrice) next.set("minPrice", params.minPrice);
    if (params.maxPrice) next.set("maxPrice", params.maxPrice);
    if (params.minRating) next.set("minRating", params.minRating);
    if (params.inStock) next.set("inStock", params.inStock);
    if (params.onSale) next.set("onSale", params.onSale);
    if (targetPage > 1) next.set("page", String(targetPage));
    const search = next.toString();
    return search ? `/search?${search}` : "/search";
  }

  if (!query) {
    return (
      <div className="container py-16">
        <EmptyState
          title="Search LocalMart"
          description="Use the search bar above to find products by name."
          actionLabel="Browse all products"
          actionHref="/products"
        />
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Search results for &ldquo;{query}&rdquo;
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{total} products found</p>
        </div>
        {products.length > 0 && <SortDropdown />}
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <FilterSidebar />

        <div className="flex-1">
          {products.length === 0 ? (
            <EmptyState
              title={`No results for "${query}"`}
              description="Try a different search term, or browse our categories."
              actionLabel="Browse all products"
              actionHref="/products"
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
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
