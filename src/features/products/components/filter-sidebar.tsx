"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RatingStars } from "@/components/shared/rating-stars";
import { formatCurrency } from "@/lib/utils";
import { PRODUCT_CATEGORIES } from "@/lib/constants";

const MAX_PRICE = 5000;
const RATING_OPTIONS = [4, 3, 2, 1];

export function FilterSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialMin = Number(searchParams.get("minPrice")) || 0;
  const initialMax = Number(searchParams.get("maxPrice")) || MAX_PRICE;

  const [priceRange, setPriceRange] = useState<[number, number]>([initialMin, initialMax]);

  const selectedCategory = searchParams.get("category");
  const selectedRating = Number(searchParams.get("minRating")) || 0;
  const inStockOnly = searchParams.get("inStock") === "1";
  const onSaleOnly = searchParams.get("onSale") === "1";

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  function handlePriceCommit(value: number[]) {
    const [min, max] = value;
    updateParams({
      minPrice: min > 0 ? String(min) : null,
      maxPrice: max < MAX_PRICE ? String(max) : null,
    });
  }

  function clearAllFilters() {
    router.push(pathname);
  }

  const hasActiveFilters =
    selectedCategory || selectedRating || inStockOnly || onSaleOnly || initialMin > 0 || initialMax < MAX_PRICE;

  return (
    <aside className="flex w-full flex-col gap-6 lg:w-64 lg:shrink-0">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-semibold">Filters</h3>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearAllFilters} className="h-auto px-2 py-1 text-xs">
            Clear all
          </Button>
        )}
      </div>

      <div>
        <Label className="mb-3 block text-sm font-semibold">Category</Label>
        <div className="flex flex-col gap-2.5">
          {PRODUCT_CATEGORIES.map((category) => (
            <label key={category.slug} className="flex items-center gap-2.5 text-sm">
              <Checkbox
                checked={selectedCategory === category.slug}
                onCheckedChange={(checked) =>
                  updateParams({ category: checked ? category.slug : null })
                }
              />
              {category.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <Label className="mb-3 block text-sm font-semibold">Price Range</Label>
        <Slider
          value={priceRange}
          min={0}
          max={MAX_PRICE}
          step={50}
          onValueChange={(value) => setPriceRange(value as [number, number])}
          onValueCommit={handlePriceCommit}
        />
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{formatCurrency(priceRange[0])}</span>
          <span>{formatCurrency(priceRange[1])}+</span>
        </div>
      </div>

      <div>
        <Label className="mb-3 block text-sm font-semibold">Rating</Label>
        <div className="flex flex-col gap-2.5">
          {RATING_OPTIONS.map((rating) => (
            <label key={rating} className="flex items-center gap-2.5 text-sm">
              <Checkbox
                checked={selectedRating === rating}
                onCheckedChange={(checked) =>
                  updateParams({ minRating: checked ? String(rating) : null })
                }
              />
              <RatingStars rating={rating} />
              <span className="text-muted-foreground">&amp; up</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <Label className="mb-3 block text-sm font-semibold">Availability &amp; Offers</Label>
        <div className="flex flex-col gap-2.5">
          <label className="flex items-center gap-2.5 text-sm">
            <Checkbox
              checked={inStockOnly}
              onCheckedChange={(checked) => updateParams({ inStock: checked ? "1" : null })}
            />
            In Stock Only
          </label>
          <label className="flex items-center gap-2.5 text-sm">
            <Checkbox
              checked={onSaleOnly}
              onCheckedChange={(checked) => updateParams({ onSale: checked ? "1" : null })}
            />
            On Sale
          </label>
        </div>
      </div>
    </aside>
  );
}
