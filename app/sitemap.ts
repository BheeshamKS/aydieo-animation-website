import type { MetadataRoute } from "next";

import { settings } from "@/lib/settings";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${settings.siteUrl}/`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
