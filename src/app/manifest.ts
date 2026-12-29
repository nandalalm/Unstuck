import type { MetadataRoute } from "next";
import { meta } from "@/content";
import { siteCopy } from "@/content/copy";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${meta.name}: ${meta.title}`,
    short_name: meta.name,
    description: siteCopy.description,
    start_url: "/",
    display: "standalone",
    background_color: "#fbfaf6",
    theme_color: "#fbfaf6",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
