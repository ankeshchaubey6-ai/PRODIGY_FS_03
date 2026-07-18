import Link from "next/link";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export function InvoiceButton({ orderId }: { orderId: string }) {
  return (
    <Button asChild variant="outline">
      <Link href={`/orders/${orderId}/invoice`} target="_blank" rel="noopener noreferrer">
        <FileText className="h-4 w-4" />
        View Invoice
      </Link>
    </Button>
  );
}
