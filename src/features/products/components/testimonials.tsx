import { Star } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";

const TESTIMONIALS = [
  {
    name: "Priya Sharma",
    role: "Verified Buyer",
    quote:
      "Ordering groceries has never been this easy. Delivery was quick and everything arrived fresh.",
    rating: 5,
  },
  {
    name: "Arjun Mehta",
    role: "Verified Buyer",
    quote:
      "Found exactly the local specials I used to buy in-store. Love that it's all online now.",
    rating: 5,
  },
  {
    name: "Sneha Iyer",
    role: "Verified Buyer",
    quote: "Great prices on electronics and the checkout process was smooth and fast.",
    rating: 4,
  },
];

export function Testimonials() {
  return (
    <section className="container py-14">
      <SectionHeading
        eyebrow="Reviews"
        title="What our customers say"
        description="Real feedback from real LocalMart shoppers."
      />
      <div className="grid gap-6 sm:grid-cols-3">
        {TESTIMONIALS.map((testimonial) => (
          <div
            key={testimonial.name}
            className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6"
          >
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={
                    i < testimonial.rating
                      ? "h-4 w-4 fill-warning text-warning"
                      : "h-4 w-4 fill-muted text-muted"
                  }
                />
              ))}
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              &ldquo;{testimonial.quote}&rdquo;
            </p>
            <div>
              <p className="text-sm font-semibold">{testimonial.name}</p>
              <p className="text-xs text-muted-foreground">{testimonial.role}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
