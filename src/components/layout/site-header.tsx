"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { CartTrigger } from "@/features/cart/components/cart-trigger";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import { SearchBar } from "@/features/search/components/search-bar";
import { MAIN_NAV_LINKS, APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <header
      suppressHydrationWarning
      className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
    >
      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <button
            className="md:hidden"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="font-display text-xl font-bold tracking-tight text-primary">
            {APP_NAME}
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {MAIN_NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden flex-1 items-center justify-center px-8 lg:flex">
          <SearchBar className="max-w-md" />
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Search"
            className="lg:hidden"
            onClick={() => setMobileSearchOpen((open) => !open)}
          >
            <Search className="h-5 w-5" />
          </Button>

          <ThemeToggle />

          <CartTrigger />
          <NotificationBell />

          <SignedIn>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
          <SignedOut>
            <div className="ml-1 flex items-center gap-2">
              <Button asChild size="sm" variant="outline">
                <Link href="/sign-up">Sign Up</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/sign-in">Sign In</Link>
              </Button>
            </div>
          </SignedOut>
        </div>
      </div>

      {mobileSearchOpen && (
        <div className="border-t border-border bg-background p-3 lg:hidden">
          <SearchBar autoFocus />
        </div>
      )}

      <div
        className={cn(
          "overflow-hidden border-t border-border bg-background transition-[max-height] duration-300 md:hidden",
          mobileOpen ? "max-h-80" : "max-h-0"
        )}
      >
        <nav className="container flex flex-col gap-1 py-3">
          {MAIN_NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-accent"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
