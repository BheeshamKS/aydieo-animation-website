import "server-only";

import { site } from "@/content/site";

const trim = (value: string) => value.replace(/\/+$/, "");

export const settings = {
  siteUrl: trim(process.env.NEXT_PUBLIC_SITE_URL || "https://aydieo.com"),
  indexable: process.env.NEXT_PUBLIC_INDEXABLE === "true",
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/",
  email: process.env.CONTACT_TO_EMAIL || site.email,
  mediaBase: trim(process.env.NEXT_PUBLIC_MEDIA_BASE_URL || ""),
} as const;

/** Prefix a /media path with the optional external media origin. */
export function media(path: string) {
  return `${settings.mediaBase}${path}`;
}
