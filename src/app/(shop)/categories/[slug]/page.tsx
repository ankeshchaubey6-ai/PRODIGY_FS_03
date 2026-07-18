import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { SortDropdown } from "@/features/products/components/sort-dropdown";
import { getCategoryBySlug, getAllCategorySlugs } from "@/features/categories/actions/queries";
import { getPaginatedProducts, type ProductSortOption } from "@/features/products/actions/queries";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

export const revalidate = 300;


interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; sort?: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllCategorySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) return { title: "Category Not Found" };

  return {
    title: category.name,
    description: category.description ?? `Shop ${category.name} at LocalMart.`,
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const search = await searchParams;

  const category = await getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const page = Math.max(1, Number(search.page) || 1);
  const sort = (search.sort as ProductSortOption) || "newest";

  const { products, totalPages, total } = await getPaginatedProducts({
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    sort,
    categorySlug: slug,
  });

  function buildHref(targetPage: number) {
    const next = new URLSearchParams();
    if (search.sort) next.set("sort", search.sort);
    if (targetPage > 1) next.set("page", String(targetPage));
    const query = next.toString();
    return query ? `/categories/${slug}?${query}` : `/categories/${slug}`;
  }

  return (
    <div className="container py-10">
      <Breadcrumbs
        items={[
          { label: "Categories", href: "/categories" },
          ...(category.parent
            ? [{ label: category.parent.name, href: `/categories/${category.parent.slug}` }]
            : []),
          { label: category.name },
        ]}
      />

      <div className="mt-4 mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {category.name}
          </h1>
          {category.description && (
            <p className="mt-1 max-w-2xl text-muted-foreground">{category.description}</p>
          )}
          <p className="mt-1 text-sm text-muted-foreground">{total} products</p>
        </div>
        <SortDropdown />
      </div>

      {category.children.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {category.children.map((child) => (
            <Link
              key={child.slug}
              href={`/categories/${child.slug}`}
              className="rounded-full border border-border px-3.5 py-1.5 text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary"
            >
              {child.name}
            </Link>
          ))}
        </div>
      )}

      {products.length === 0 ? (
        <EmptyState
          title="No products in this category yet"
          description="Check back soon, or browse our full catalog."
          actionLabel="Browse all products"
          actionHref="/products"
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination currentPage={page} totalPages={totalPages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}
