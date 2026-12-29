import type { MetadataRoute } from "next";

/*
 * Crawlers may read pages either way: they need to see the noindex tag, and
 * WhatsApp needs to read the page to show a link preview.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}
