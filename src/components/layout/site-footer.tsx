import Link from "next/link";
import { Facebook, Instagram, Twitter } from "lucide-react";
import { NewsletterForm } from "@/components/shared/newsletter-form";
import { APP_NAME, FOOTER_LINKS } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container py-12">
        <div className="flex flex-col gap-8 border-b border-border pb-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-display text-xl font-bold">Stay in the loop</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Get new arrivals, local specials, and exclusive offers in your inbox.
            </p>
          </div>
          <NewsletterForm />
        </div>

        <div className="grid grid-cols-2 gap-8 py-10 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <Link href="/" className="font-display text-lg font-bold text-primary">
              {APP_NAME}
            </Link>
            <p className="mt-3 text-sm text-muted-foreground">
              Your local store, now online. Quality products, fast delivery, fair prices.
            </p>
            <div className="mt-4 flex items-center gap-3">
              <Link href="#" aria-label="Facebook" className="text-muted-foreground hover:text-primary">
                <Facebook className="h-4 w-4" />
              </Link>
              <Link href="#" aria-label="Instagram" className="text-muted-foreground hover:text-primary">
                <Instagram className="h-4 w-4" />
              </Link>
              <Link href="#" aria-label="Twitter" className="text-muted-foreground hover:text-primary">
                <Twitter className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <FooterColumn title="Company" links={FOOTER_LINKS.company} />
          <FooterColumn title="Support" links={FOOTER_LINKS.support} />
          <FooterColumn title="Legal" links={FOOTER_LINKS.legal} />
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
          <p>Built with Next.js, Prisma &amp; Clerk.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: ReadonlyArray<{ href: string; label: string }>;
}) {
  return (
    <div>
      <h4 className="text-sm font-semibold">{title}</h4>
      <ul className="mt-3 flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
