import { SectionHeading } from "@/components/shared/section-heading";
import { ProductCard } from "@/components/shared/product-card";
import { getRelatedProducts } from "@/features/products/actions/queries";

interface RelatedProductsProps {
  categorySlug: string;
  excludeProductId: string;
}

export async function RelatedProducts({ categorySlug, excludeProductId }: RelatedProductsProps) {
  const products = await getRelatedProducts(categorySlug, excludeProductId);

  if (products.length === 0) return null;

  return (
    <section className="mt-16">
      <SectionHeading eyebrow="You may also like" title="Related Products" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
