import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LocalMart — Your Local Store, Online",
    short_name: "LocalMart",
    description: "Shop groceries, electronics, fashion, and local specials online.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0f7a4f",
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
    ],
  };
}
