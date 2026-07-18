import { UserButton } from "@clerk/nextjs";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function AdminTopbar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-background px-6">
      <h1 className="font-display text-lg font-semibold lg:hidden">Admin</h1>
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <UserButton afterSignOutUrl="/" />
      </div>
    </header>
  );
}
