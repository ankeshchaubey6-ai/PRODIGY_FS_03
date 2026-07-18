import Link from "next/link";
import { SectionHeading } from "@/components/shared/section-heading";
import { FallbackImage } from "@/components/shared/fallback-image";
import { getCategoriesWithProductCount } from "@/features/products/actions/queries";

export async function CategoryShowcase() {
  const categories = await getCategoriesWithProductCount();

  if (categories.length === 0) return null;

  return (
    <section className="container py-14">
      <SectionHeading
        eyebrow="Browse"
        title="Shop by Category"
        description="Find exactly what you need, faster."
        viewAllHref="/categories"
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/categories/${category.slug}`}
            className="group relative aspect-square overflow-hidden rounded-2xl bg-muted"
          >
            {category.image ? (
              <FallbackImage
                src={category.image}
                alt={category.name}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="font-display font-semibold text-white">{category.name}</p>
              <p className="text-xs text-white/80">{category.productCount} products</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
