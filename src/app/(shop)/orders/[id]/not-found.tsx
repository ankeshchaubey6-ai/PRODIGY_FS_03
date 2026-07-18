import Link from "next/link";
import { FileSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OrderNotFound() {
  return (
    <div className="container flex flex-col items-center justify-center gap-4 py-24 text-center">
      <FileSearch className="h-12 w-12 text-muted-foreground" />
      <h1 className="font-display text-2xl font-bold">Order Not Found</h1>
      <p className="max-w-sm text-muted-foreground">
        We couldn&apos;t find this order, or it doesn&apos;t belong to your account.
      </p>
      <Button asChild className="mt-2">
        <Link href="/orders">Back to Orders</Link>
      </Button>
    </div>
  );
}
