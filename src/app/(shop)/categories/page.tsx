import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import { getAllCategories } from "@/features/categories/actions/queries";

export const metadata: Metadata = {
  title: "All Categories",
  description: "Browse every category at LocalMart — electronics, groceries, fashion, and more.",
};

export default async function CategoriesPage() {
  const categories = await getAllCategories();

  return (
    <div className="container py-10">
      <Breadcrumbs items={[{ label: "Categories" }]} />

      <div className="mt-4 mb-8">
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Shop by Category
        </h1>
        <p className="mt-1 text-muted-foreground">
          {categories.length} categories to explore
        </p>
      </div>

      {categories.length === 0 ? (
        <EmptyState title="No categories yet" description="Categories will appear here once added." />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg"
            >
              <Link href={`/categories/${category.slug}`} className="relative block aspect-[16/9] bg-muted">
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-display text-lg font-semibold text-white">{category.name}</p>
                  <p className="text-xs text-white/80">{category.productCount} products</p>
                </div>
              </Link>

              {category.children.length > 0 && (
                <div className="flex flex-wrap gap-2 p-4">
                  {category.children.map((child) => (
                    <Link
                      key={child.id}
                      href={`/categories/${child.slug}`}
                      className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground hover:border-primary hover:text-primary"
                    >
                      {child.name} ({child.productCount})
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
