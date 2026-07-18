import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDate } from "@/lib/utils";
import type { InventoryLogRow } from "@/features/inventory/actions/queries";

export function InventoryLogTable({ logs }: { logs: InventoryLogRow[] }) {
  if (logs.length === 0) {
    return <EmptyState title="No inventory changes yet" />;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead>Change</TableHead>
          <TableHead>Reason</TableHead>
          <TableHead>Note</TableHead>
          <TableHead>Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {logs.map((log) => (
          <TableRow key={log.id}>
            <TableCell className="text-sm font-medium">{log.productTitle}</TableCell>
            <TableCell>
              <Badge variant={log.change > 0 ? "success" : "destructive"}>
                {log.change > 0 ? `+${log.change}` : log.change}
              </Badge>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">{log.reason}</TableCell>
            <TableCell className="max-w-xs truncate text-sm text-muted-foreground">{log.note ?? "—"}</TableCell>
            <TableCell className="text-sm text-muted-foreground">{formatDate(log.createdAt)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
