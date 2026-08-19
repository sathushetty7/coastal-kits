import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Coastal Kits",
    short_name: "Coastal Kits",
    description: "Where every thread has a story.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#062832",
    theme_color: "#062832",
    orientation: "portrait",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}