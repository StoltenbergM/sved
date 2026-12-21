import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sved",
    short_name: "Sved",
    description: "Saml point sammen med din makker – og slå de andre par.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f1411",
    theme_color: "#0f1411",
    lang: "da",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
