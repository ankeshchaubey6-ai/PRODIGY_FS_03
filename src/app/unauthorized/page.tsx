import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <ShieldAlert className="h-12 w-12 text-destructive" />
      <h1 className="font-display text-2xl font-bold">Access Denied</h1>
      <p className="max-w-sm text-muted-foreground">
        You don&apos;t have permission to view this page. If you believe this is a
        mistake, please contact support.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
      >
        Back to Home
      </Link>
    </main>
  );
}
