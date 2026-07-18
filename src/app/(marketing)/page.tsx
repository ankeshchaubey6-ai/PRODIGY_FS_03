import { Suspense } from "react";
import { Hero } from "@/features/products/components/hero";

export const revalidate = 60;

import { CategoryShowcase } from "@/features/products/components/category-showcase";
import { ProductSection } from "@/features/products/components/product-section";
import { OffersBanner } from "@/features/products/components/offers-banner";
import { Testimonials } from "@/features/products/components/testimonials";
import { ProductGridSkeleton } from "@/components/shared/product-grid-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getFeaturedProducts,
  getTrendingProducts,
  getNewArrivalProducts,
  getOfferProducts,
} from "@/features/products/actions/queries";

export default function HomePage() {
  return (
    <>
      <Hero />

      <Suspense fallback={<CategorySkeleton />}>
        <CategoryShowcase />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <ProductSection
          eyebrow="Handpicked"
          title="Featured Products"
          description="Our top picks this week, just for you."
          viewAllHref="/products?filter=featured"
          fetcher={getFeaturedProducts}
        />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <ProductSection
          eyebrow="Popular"
          title="Trending Now"
          description="What everyone's adding to their cart."
          viewAllHref="/products?sort=popularity"
          fetcher={getTrendingProducts}
        />
      </Suspense>

      <OffersBanner />

      <Suspense fallback={<SectionSkeleton />}>
        <ProductSection
          eyebrow="Just in"
          title="New Arrivals"
          description="Fresh stock, straight to your doorstep."
          viewAllHref="/products?filter=new-arrivals"
          fetcher={getNewArrivalProducts}
        />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <ProductSection
          eyebrow="Save more"
          title="Today's Offers"
          description="Limited-time discounts you don't want to miss."
          viewAllHref="/products?filter=offers"
          fetcher={getOfferProducts}
        />
      </Suspense>

      <Testimonials />
    </>
  );
}

function SectionSkeleton() {
  return (
    <section className="container py-14">
      <div className="mb-8 flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-7 w-56" />
        </div>
      </div>
      <ProductGridSkeleton />
    </section>
  );
}

function CategorySkeleton() {
  return (
    <section className="container py-14">
      <div className="mb-8 space-y-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-7 w-48" />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="aspect-square w-full rounded-2xl" />
        ))}
      </div>
    </section>
  );
}
