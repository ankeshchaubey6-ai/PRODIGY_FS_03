"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { FallbackImage } from "@/components/shared/fallback-image";

interface ImageGalleryProps {
  images: string[];
  title: string;
}

export function ImageGallery({ images, title }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const fallbackImages = images.length > 0 ? images : [];

  if (fallbackImages.length === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-muted text-sm text-muted-foreground">
        No image available
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-muted">
        <FallbackImage
          src={fallbackImages[activeIndex] ?? fallbackImages[0]!}
          alt={title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {fallbackImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {fallbackImages.map((image, index) => (
            <button
              key={image + index}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-colors",
                index === activeIndex ? "border-primary" : "border-transparent"
              )}
              aria-label={`View image ${index + 1}`}
            >
              <FallbackImage src={image} alt={`${title} thumbnail ${index + 1}`} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
