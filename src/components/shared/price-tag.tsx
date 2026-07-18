import { formatCurrency, calculateDiscountPercent } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PriceTagProps {
  price: number;
  discountPrice?: number | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function PriceTag({ price, discountPrice, size = "md", className }: PriceTagProps) {
  const hasDiscount = !!discountPrice && discountPrice < price;
  const percentOff = calculateDiscountPercent(price, discountPrice);

  const textSize = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-xl",
  }[size];

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className={cn("font-semibold", textSize)}>
        {formatCurrency(hasDiscount ? discountPrice! : price)}
      </span>
      {hasDiscount && (
        <>
          <span className="text-sm text-muted-foreground line-through">
            {formatCurrency(price)}
          </span>
          <span className="text-xs font-semibold text-success">{percentOff}% off</span>
        </>
      )}
    </div>
  );
}
