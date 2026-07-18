import Image from "next/image";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency } from "@/lib/utils";
import type { TopSellingProduct } from "@/features/admin-dashboard/actions/queries";

export function TopProductsTable({ products }: { products: TopSellingProduct[] }) {
  if (products.length === 0) {
    return <EmptyState title="No sales yet" description="Top-selling products will appear here." />;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead>Sold</TableHead>
          <TableHead>Revenue</TableHead>
          <TableHead>Stock</TableHead>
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
            <TableCell className="text-sm">{product.soldCount}</TableCell>
            <TableCell className="text-sm font-semibold">{formatCurrency(product.revenue)}</TableCell>
            <TableCell>
              <Badge variant={product.stock <= 10 ? "warning" : "secondary"}>{product.stock} left</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
