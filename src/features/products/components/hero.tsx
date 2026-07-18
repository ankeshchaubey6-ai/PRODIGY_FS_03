import Link from "next/link";
import { ArrowRight, Truck, ShieldCheck, BadgePercent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FallbackImage } from "@/components/shared/fallback-image";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-background to-background dark:from-brand-900/20">
      <div className="container grid gap-10 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
            Now delivering across your city
          </span>
          <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Your local store,
            <br />
            <span className="text-primary">now online.</span>
          </h1>
          <p className="max-w-md text-lg text-muted-foreground">
            Groceries, electronics, fashion, and local specials — delivered fast,
            priced fair, picked by your neighborhood store.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/products">
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/products?filter=offers">View Offers</Link>
            </Button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-4 border-t border-border pt-6">
            <Feature icon={Truck} label="Fast local delivery" />
            <Feature icon={ShieldCheck} label="Secure checkout" />
            <Feature icon={BadgePercent} label="Everyday low prices" />
          </div>
        </div>

        <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl shadow-xl lg:max-w-none">
          <FallbackImage
            src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136"
            alt="Shopping at LocalMart"
            fill
            priority
            sizes="(max-width: 1024px) 90vw, 45vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}

function Feature({ icon: Icon, label }: { icon: typeof Truck; label: string }) {
  return (
    <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-2">
      <Icon className="h-4 w-4 shrink-0 text-primary" />
      <span className="text-xs font-medium text-muted-foreground sm:text-sm">{label}</span>
    </div>
  );
}
