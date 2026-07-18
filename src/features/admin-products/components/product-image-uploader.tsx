"use client";

import "@uploadthing/react/styles.css";
import Image from "next/image";
import { X } from "lucide-react";
import { toast } from "sonner";
import { UploadDropzone } from "@/lib/uploadthing";

interface ProductImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
}

export function ProductImageUploader({ images, onChange }: ProductImageUploaderProps) {
  function removeImage(url: string) {
    onChange(images.filter((img) => img !== url));
  }

  return (
    <div className="flex flex-col gap-3">
      {images.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {images.map((url) => (
            <div key={url} className="relative h-20 w-20 overflow-hidden rounded-lg border border-border">
              <Image src={url} alt="Product image" fill className="object-cover" />
              <button
                type="button"
                onClick={() => removeImage(url)}
                className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80"
                aria-label="Remove image"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <UploadDropzone
        endpoint="productImageUploader"
        onClientUploadComplete={(res) => {
          const newUrls = res.map((file) => file.url);
          onChange([...images, ...newUrls]);
          toast.success(`Uploaded ${newUrls.length} image${newUrls.length > 1 ? "s" : ""}`);
        }}
        onUploadError={(error) => {
          toast.error(`Upload failed: ${error.message}`);
        }}
        className="ut-label:text-sm ut-allowed-content:text-xs border-border ut-button:bg-primary"
      />
    </div>
  );
}
