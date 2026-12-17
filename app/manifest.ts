import type { MetadataRoute } from "next";
import { SITE_METADATA } from "@/lib/prixpack-config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_METADATA.name} — ${SITE_METADATA.tagline}`,
    short_name: SITE_METADATA.name,
    description: SITE_METADATA.description,
    start_url: "/",
    display: "standalone",
    background_color: "#080A09",
    theme_color: "#080A09",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
