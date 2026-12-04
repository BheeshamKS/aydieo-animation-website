import "server-only";

import { readFileSync } from "node:fs";
import path from "node:path";

import { instagramSettings } from "@/content/instagram";
import { media, settings } from "@/lib/settings";

export type InstagramPost = {
  slug: string;
  label: string;
  image: string;
  width: number;
  height: number;
  url: string;
};

type ManifestEntry = {
  slug: string;
  label: string;
  image: string;
  width: number;
  height: number;
  url?: string | null;
};

const MANIFEST = path.join(process.cwd(), "public", "media", "instagram", "manifest.json");

export function getInstagramPosts(): InstagramPost[] {
  let entries: ManifestEntry[] = [];
  try {
    entries = JSON.parse(readFileSync(MANIFEST, "utf8")) as ManifestEntry[];
  } catch {
    return [];
  }

  return entries.slice(0, instagramSettings.limit).map((entry) => ({
    ...entry,
    image: media(entry.image),
    url:
      instagramSettings.urls[entry.slug] ??
      instagramSettings.urls[entry.label] ??
      entry.url ??
      (settings.instagramUrl || "https://www.instagram.com/"),
  }));
}
