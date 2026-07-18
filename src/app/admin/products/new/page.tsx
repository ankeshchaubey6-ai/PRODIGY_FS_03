import type { Metadata } from "next";
import { ProductForm } from "@/features/admin-products/components/product-form";
import { getCategoryOptions } from "@/features/admin-products/actions/queries";

export const metadata: Metadata = {
  title: "Add Product",
};

export default async function NewProductPage() {
  const categories = await getCategoryOptions();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Add Product</h1>
        <p className="mt-1 text-sm text-muted-foreground">Create a new product listing.</p>
      </div>
      <ProductForm categories={categories} />
    </div>
  );
}
