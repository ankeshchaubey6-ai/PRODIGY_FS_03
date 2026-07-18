import type { Metadata } from "next";
import { BulkStockUpdateForm } from "@/features/admin-products/components/bulk-stock-update-form";

export const metadata: Metadata = {
  title: "Bulk Stock Update",
};

export default function BulkUpdatePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Bulk Stock Update</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update stock quantities for many products at once using their SKUs.
        </p>
      </div>
      <BulkStockUpdateForm />
    </div>
  );
}
