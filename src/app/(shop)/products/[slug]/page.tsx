import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ImageGallery } from "@/features/products/components/image-gallery";
import { ProductInfo } from "@/features/products/components/product-info";
import { ProductTabs } from "@/features/products/components/product-tabs";
import { RelatedProducts } from "@/features/products/components/related-products";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductGridSkeleton } from "@/components/shared/product-grid-skeleton";
import { getProductBySlug } from "@/features/products/actions/queries";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: product.title,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.title,
      description: product.description.slice(0, 160),
      images: product.images[0] ? [product.images[0]] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="container py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        <ImageGallery images={product.images} title={product.title} />
        <ProductInfo product={product} />
      </div>

      <Suspense fallback={<TabsSkeleton />}>
        <ProductTabs product={product} />
      </Suspense>

      <Suspense fallback={<ProductGridSkeleton count={4} />}>
        <RelatedProducts categorySlug={product.category.slug} excludeProductId={product.id} />
      </Suspense>
    </div>
  );
}

function TabsSkeleton() {
  return (
    <div className="mt-12 space-y-4">
      <Skeleton className="h-11 w-72 rounded-lg" />
      <Skeleton className="h-32 w-full max-w-3xl" />
    </div>
  );
}
