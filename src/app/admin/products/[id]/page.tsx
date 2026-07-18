import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/features/admin-products/components/product-form";
import { getProductForEdit, getCategoryOptions } from "@/features/admin-products/actions/queries";

export const metadata: Metadata = {
  title: "Edit Product",
};

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const [product, categories] = await Promise.all([getProductForEdit(id), getCategoryOptions()]);

  if (!product) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Edit Product</h1>
        <p className="mt-1 text-sm text-muted-foreground">{product.title}</p>
      </div>
      <ProductForm
        categories={categories}
        productId={product.id}
        defaultValues={{
          title: product.title,
          description: product.description,
          price: product.price,
          discountPrice: product.discountPrice,
          sku: product.sku,
          stock: product.stock,
          categoryId: product.categoryId,
          images: product.images,
          specs: product.specs,
          status: product.status as "DRAFT" | "ACTIVE" | "ARCHIVED",
          isFeatured: product.isFeatured,
          isNewArrival: product.isNewArrival,
        }}
      />
    </div>
  );
}
