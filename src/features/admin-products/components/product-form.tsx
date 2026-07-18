"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductImageUploader } from "@/features/admin-products/components/product-image-uploader";
import { SpecsEditor } from "@/features/admin-products/components/specs-editor";
import { productFormSchema, type ProductFormValues } from "@/features/admin-products/schemas/product-schema";
import { createProduct, updateProduct } from "@/features/admin-products/actions/product-actions";

interface ProductFormProps {
  categories: { id: string; name: string }[];
  defaultValues?: Partial<ProductFormValues>;
  productId?: string;
}

const EMPTY_DEFAULTS: ProductFormValues = {
  title: "",
  description: "",
  price: 0,
  discountPrice: "",
  sku: "",
  stock: 0,
  categoryId: "",
  images: [],
  specs: [],
  status: "ACTIVE",
  isFeatured: false,
  isNewArrival: false,
};

export function ProductForm({ categories, defaultValues, productId }: ProductFormProps) {
  const router = useRouter();
  const isEditMode = !!productId;
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
  });

  const images = watch("images");
  const specs = watch("specs");

  async function onSubmit(values: ProductFormValues) {
    setSubmitting(true);
    const result = isEditMode
      ? await updateProduct(productId!, values)
      : await createProduct(values);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    router.push("/admin/products");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-5 rounded-2xl border border-border p-6">
          <Field label="Title" error={errors.title?.message}>
            <Input {...register("title")} placeholder="Wireless Headphones" />
          </Field>

          <Field label="Description" error={errors.description?.message}>
            <Textarea {...register("description")} rows={5} placeholder="Describe the product…" />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Price (₹)" error={errors.price?.message}>
              <Input type="number" step="0.01" {...register("price")} />
            </Field>
            <Field label="Discount Price (₹, optional)" error={errors.discountPrice?.message}>
              <Input type="number" step="0.01" {...register("discountPrice")} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="SKU" error={errors.sku?.message}>
              <Input {...register("sku")} placeholder="ELEC-HEAD-1234" />
            </Field>
            <Field label="Stock Quantity" error={errors.stock?.message}>
              <Input type="number" {...register("stock")} />
            </Field>
          </div>

          <Field label="Specifications" error={errors.specs?.message as string | undefined}>
            <SpecsEditor specs={specs} onChange={(value) => setValue("specs", value)} />
          </Field>
        </div>

        <div className="flex flex-col gap-5">
          <div className="rounded-2xl border border-border p-6">
            <Field label="Category" error={errors.categoryId?.message}>
              <Controller
                control={control}
                name="categoryId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <div className="mt-4">
              <Field label="Status" error={errors.status?.message}>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="DRAFT">Draft</SelectItem>
                        <SelectItem value="ARCHIVED">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" {...register("isFeatured")} className="h-4 w-4 rounded border-input" />
                Featured product
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" {...register("isNewArrival")} className="h-4 w-4 rounded border-input" />
                New arrival
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-border p-6">
            <Field label="Product Images" error={errors.images?.message}>
              <ProductImageUploader images={images} onChange={(value) => setValue("images", value)} />
            </Field>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting} size="lg">
          {submitting ? "Saving…" : isEditMode ? "Save Changes" : "Create Product"}
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={() => router.push("/admin/products")}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
