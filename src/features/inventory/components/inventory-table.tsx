import Image from "next/image";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { StockAdjustDialog } from "@/features/inventory/components/stock-adjust-dialog";
import { formatCurrency } from "@/lib/utils";
import type { InventoryProductRow } from "@/features/inventory/actions/queries";

export function InventoryTable({ products }: { products: InventoryProductRow[] }) {
  if (products.length === 0) {
    return <EmptyState title="No products match this filter" />;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead>SKU</TableHead>
          <TableHead>Stock</TableHead>
          <TableHead>Unit Price</TableHead>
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
                <span className="line-clamp-1 text-sm font-medium">{product.title}</span>
              </div>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">{product.sku}</TableCell>
            <TableCell>
              <Badge variant={product.stock === 0 ? "destructive" : product.stock <= 10 ? "warning" : "secondary"}>
                {product.stock === 0 ? "Out of stock" : `${product.stock} units`}
              </Badge>
            </TableCell>
            <TableCell className="text-sm">{formatCurrency(product.price)}</TableCell>
            <TableCell className="text-right">
              <StockAdjustDialog productId={product.id} productTitle={product.title} currentStock={product.stock} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
