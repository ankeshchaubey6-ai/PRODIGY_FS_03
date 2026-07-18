"use client";

import { useEffect, useState } from "react";
import Image, { type ImageProps } from "next/image";

const FALLBACK_IMAGE =
  'data:image/svg+xml;charset=UTF-8,%3Csvg xmlns%3D"http://www.w3.org/2000/svg" width%3D"800" height%3D"800" viewBox%3D"0 0 800 800"%3E%3Cdefs%3E%3ClinearGradient id%3D"a" x1%3D"0%25" y1%3D"0%25" x2%3D"100%25" y2%3D"100%25"%3E%3Cstop offset%3D"0%25" stop-color%3D"%23f3f4f6"/%3E%3Cstop offset%3D"100%25" stop-color%3D"%23d1d5db"/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width%3D"800" height%3D"800" rx%3D"48" fill%3D"url(%23a)"/%3E%3Cpath d%3D"M240 520c48-104 96-156 160-156s112 52 160 156" fill%3D"none" stroke%3D"%239ca3af" stroke-width%3D"24" stroke-linecap%3D"round"/%3E%3Ccircle cx%3D"320" cy%3D"320" r%3D"44" fill%3D"%239ca3af"/%3E%3C/svg%3E';

type FallbackImageProps = Omit<ImageProps, "src"> & {
  src: ImageProps["src"];
  fallbackSrc?: string;
};

export function FallbackImage({ src, fallbackSrc = FALLBACK_IMAGE, ...props }: FallbackImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  return (
    <Image
      {...props}
      src={currentSrc}
      unoptimized
      onError={() => setCurrentSrc(fallbackSrc)}
    />
  );
}
