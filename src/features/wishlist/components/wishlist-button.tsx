"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getIsWishlisted, toggleWishlist } from "@/features/wishlist/actions/wishlist-actions";

interface WishlistButtonProps {
  productId: string;
  variant?: "icon" | "icon-floating";
  className?: string;
}

export function WishlistButton({ productId, variant = "icon", className }: WishlistButtonProps) {
  const { isSignedIn } = useUser();
  const router = useRouter();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isSignedIn) return;
    getIsWishlisted(productId).then(setIsWishlisted);
  }, [productId, isSignedIn]);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (!isSignedIn) {
      router.push("/sign-in");
      return;
    }

    const optimisticNext = !isWishlisted;
    setIsWishlisted(optimisticNext);

    startTransition(async () => {
      const result = await toggleWishlist(productId);
      if (!result.success) {
        setIsWishlisted(!optimisticNext);
        toast.error(result.message ?? "Something went wrong.");
        return;
      }
      setIsWishlisted(result.inWishlist);
      toast.success(result.inWishlist ? "Added to wishlist" : "Removed from wishlist");
      router.refresh();
    });
  }

  return (
    <Button
      size="icon"
      variant={variant === "icon-floating" ? "secondary" : "outline"}
      className={cn(
        variant === "icon-floating" &&
          "h-8 w-8 rounded-full opacity-0 shadow transition-opacity group-hover:opacity-100",
        className
      )}
      aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
      onClick={handleClick}
      disabled={isPending}
    >
      <Heart className={cn("h-4 w-4", isWishlisted && "fill-destructive text-destructive")} />
    </Button>
  );
}
