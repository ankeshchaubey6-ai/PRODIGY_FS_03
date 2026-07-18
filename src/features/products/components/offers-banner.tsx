import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function OffersBanner() {
  return (
    <section className="container py-14">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-brand-700 p-8 text-primary-foreground">
          <p className="text-sm font-semibold uppercase tracking-wide opacity-90">Limited time</p>
          <h3 className="mt-2 font-display text-2xl font-bold">Flat 10% off your first order</h3>
          <p className="mt-2 max-w-xs text-sm opacity-90">
            Use code <span className="font-semibold">WELCOME10</span> at checkout on orders above
            ₹500.
          </p>
          <Button asChild variant="secondary" size="sm" className="mt-5">
            <Link href="/products">
              Shop Now <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-foreground to-foreground/80 p-8 text-background">
          <p className="text-sm font-semibold uppercase tracking-wide opacity-90">This week</p>
          <h3 className="mt-2 font-display text-2xl font-bold">₹100 off on orders above ₹999</h3>
          <p className="mt-2 max-w-xs text-sm opacity-90">
            Use code <span className="font-semibold">FLAT100</span> — stackable with free
            shipping.
          </p>
          <Button asChild variant="secondary" size="sm" className="mt-5">
            <Link href="/products?filter=offers">
              View Offers <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
