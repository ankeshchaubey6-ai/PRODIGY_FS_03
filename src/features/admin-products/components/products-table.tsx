import Link from "next/link";
import Image from "next/image";
import { Pencil } from "lucide-react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { DeleteProductDialog } from "@/features/admin-products/components/delete-product-dialog";
import { formatCurrency } from "@/lib/utils";
import type { AdminProductRow } from "@/features/admin-products/actions/queries";

const STATUS_VARIANT: Record<string, "success" | "secondary" | "warning"> = {
  ACTIVE: "success",
  DRAFT: "secondary",
  ARCHIVED: "warning",
};

export function ProductsTable({ products }: { products: AdminProductRow[] }) {
  if (products.length === 0) {
    return (
      <EmptyState
        title="No products found"
        description="Try a different search, or add your first product."
        actionLabel="Add Product"
        actionHref="/admin/products/new"
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Price</TableHead>
          <TableHead>Stock</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {product.image && (
                    <Image src={product.image} alt={product.title} fill className="object-cover" />
                  )}
                </div>
                <div>
                  <p className="line-clamp-1 text-sm font-medium">{product.title}</p>
                  <p className="text-xs text-muted-foreground">{product.sku}</p>
                </div>
              </div>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">{product.categoryName}</TableCell>
            <TableCell className="text-sm">
              {product.discountPrice ? (
                <div className="flex flex-col">
                  <span className="font-semibold">{formatCurrency(product.discountPrice)}</span>
                  <span className="text-xs text-muted-foreground line-through">
                    {formatCurrency(product.price)}
                  </span>
                </div>
              ) : (
                <span className="font-semibold">{formatCurrency(product.price)}</span>
              )}
            </TableCell>
            <TableCell>
              <Badge variant={product.stock <= 10 ? "warning" : "secondary"}>{product.stock}</Badge>
            </TableCell>
            <TableCell>
              <Badge variant={STATUS_VARIANT[product.status] ?? "secondary"}>{product.status}</Badge>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex items-center justify-end gap-1">
                <Button asChild variant="ghost" size="icon" aria-label="Edit product">
                  <Link href={`/admin/products/${product.id}`}>
                    <Pencil className="h-4 w-4" />
                  </Link>
                </Button>
                <DeleteProductDialog productId={product.id} productTitle={product.title} />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
