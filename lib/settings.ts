import "server-only";

import { footer } from "@/content/footer";

const trim = (value: string) => value.replace(/\/+$/, "");

export const settings = {
  siteUrl: trim(process.env.NEXT_PUBLIC_SITE_URL || "https://aydieo.com"),
  indexable: process.env.NEXT_PUBLIC_INDEXABLE === "true",
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL || footer.socials.instagram,
  email: process.env.CONTACT_TO_EMAIL || footer.contact.email,
  mediaBase: trim(process.env.NEXT_PUBLIC_MEDIA_BASE_URL || ""),
} as const;

/** Prefix a /media path with the optional external media origin. */
export function media(path: string) {
  return `${settings.mediaBase}${path}`;
}
