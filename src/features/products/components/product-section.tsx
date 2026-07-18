import { SectionHeading } from "@/components/shared/section-heading";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyState } from "@/components/shared/empty-state";
import type { ProductCardData } from "@/features/products/types";

interface ProductSectionProps {
  eyebrow: string;
  title: string;
  description?: string;
  viewAllHref?: string;
  fetcher: () => Promise<ProductCardData[]>;
  emptyMessage?: string;
}

export async function ProductSection({
  eyebrow,
  title,
  description,
  viewAllHref,
  fetcher,
  emptyMessage,
}: ProductSectionProps) {
  const products = await fetcher();

  if (products.length === 0) {
    return (
      <section className="container py-14">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} />
        <EmptyState
          title="Nothing here yet"
          description={emptyMessage ?? "Check back soon — new products are added regularly."}
        />
      </section>
    );
  }

  return (
    <section className="container py-14">
      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        description={description}
        viewAllHref={viewAllHref}
      />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
