/**
 * Footer details — the single place to edit the studio's contact, social and
 * location information. Nothing here is marketing copy.
 *
 * How placeholders work: a value left as an empty string ("") keeps the item
 * visible in the footer, but it is not a link — clicking it does nothing and it
 * carries a "Placeholder" tag. Fill the value in and it becomes a working link
 * on its own; no component needs to change.
 *
 * Every TODO below is a value still waiting on the studio.
 */

export const footer = {
  contact: {
    email: "aydieoanimation@gmail.com",

    /**
     * TODO: WhatsApp number in international format, e.g. "+44 7700 900123".
     * Spaces and the leading + are fine — the link is built from the digits.
     * Empty string = the placeholder number below is shown and does nothing.
     */
    whatsapp: "+1 281 750 6649",

    /** Stand-in number shown while `whatsapp` is empty. */
    whatsappPlaceholder: "+00 000 000 0000",
  },

  socials: {
    /** TODO: full Instagram profile URL, e.g. "https://www.instagram.com/aydieo". */
    instagram: "",

    /** TODO: full Facebook page URL, e.g. "https://www.facebook.com/aydieo". */
    facebook: "",

    youtube: "https://www.youtube.com/@AydieoAnimation",
  },

  /** Line breaks are kept exactly as written. Empty string = "Location coming soon". */
  location: "8 The Green ste a, DE 19901\nDover Delaware 19901\nUnited States",
} as const;
