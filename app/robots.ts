import type { MetadataRoute } from "next";

import { settings } from "@/lib/settings";

export default function robots(): MetadataRoute.Robots {
  if (!settings.indexable) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }

  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${settings.siteUrl}/sitemap.xml`,
    host: settings.siteUrl,
  };
}
