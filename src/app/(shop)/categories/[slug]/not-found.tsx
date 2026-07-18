import Link from "next/link";
import { FolderX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CategoryNotFound() {
  return (
    <div className="container flex flex-col items-center justify-center gap-4 py-24 text-center">
      <FolderX className="h-12 w-12 text-muted-foreground" />
      <h1 className="font-display text-2xl font-bold">Category Not Found</h1>
      <p className="max-w-sm text-muted-foreground">
        This category doesn&apos;t exist or may have been renamed.
      </p>
      <Button asChild className="mt-2">
        <Link href="/categories">Browse All Categories</Link>
      </Button>
    </div>
  );
}
