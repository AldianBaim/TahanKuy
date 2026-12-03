import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TahanKuy — Katalog Koleksi & Anti-Impulse Wishlist",
    short_name: "TahanKuy",
    description:
      "Data koleksi barang yang sudah dimiliki untuk cegah belanja dobel dan rem belanja impulsif dengan cooling-off timer.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F4F2EC",
    theme_color: "#F4F2EC",
    lang: "id",
    categories: ["finance", "lifestyle", "productivity", "shopping"],
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
