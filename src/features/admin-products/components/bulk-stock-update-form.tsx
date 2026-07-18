"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { bulkUpdateStock } from "@/features/admin-products/actions/product-actions";

export function BulkStockUpdateForm() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  function parseRows(): { sku: string; stock: number }[] {
    return text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [sku, stock] = line.split(",").map((part) => part.trim());
        return { sku: sku ?? "", stock: Number(stock) };
      })
      .filter((row) => row.sku && !Number.isNaN(row.stock));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const rows = parseRows();

    if (rows.length === 0) {
      toast.error("Add at least one valid 'SKU,quantity' line.");
      return;
    }

    setLoading(true);
    const result = await bulkUpdateStock({ rows });
    setLoading(false);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    setText("");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-border p-6">
      <div>
        <Label>Bulk Stock Update</Label>
        <p className="mt-1 text-xs text-muted-foreground">
          One product per line, format: <code className="rounded bg-muted px-1">SKU,quantity</code>.
          Example: <code className="rounded bg-muted px-1">ELE-WIREL-1234,50</code>
        </p>
      </div>

      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        placeholder={"ELE-WIREL-1234,50\nGRO-ORGANI-5678,120"}
        className="font-mono text-xs"
      />

      <Button type="submit" disabled={loading} className="self-start">
        {loading ? "Updating…" : "Apply Bulk Update"}
      </Button>
    </form>
  );
}
