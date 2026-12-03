/**
 * Project names and display order.
 *
 * To add a project: drop the .mp4 into ./Website-content/02_Featured Projects/,
 * then run `python scripts/compress_media.py` — it appears on the site
 * automatically. Add an entry here only to rename or reorder it.
 *
 * Slugs come from the filename, humanised: "Apple Watch Ultra 2 v2.mp4" →
 * "apple-watch-ultra-2". Renaming a file changes its slug, so rename here too.
 */

export type ProjectOverride = {
  /** Shown on hover and in the overlay. Defaults to the filename, humanised. */
  title?: string;
};

export const projectOverrides: Record<string, ProjectOverride> = {
  "apple-watch-ultra-2": { title: "Apple Watch Ultra" },
  "airpod-product-animation": { title: "AirPods" },
  "chair-animation": { title: "Chair Study" },
  "mechnical-pencil": { title: "Mechanical Pencil" },
};

/**
 * Curated order for the mosaic. Anything not listed follows, in filename order,
 * so a newly encoded project still shows up without editing this file.
 */
export const projectOrder: string[] = [
  "scooter",
  "chair-animation",
  "lens",
  "airpod-product-animation",
  "porsche-911-carrera",
  "apple-watch-ultra-2",
  "screws",
  "energy-drink",
  // Everything the owner did not name keeps its previous relative order.
  "perfume",
  "rtx-3080",
  "mechnical-pencil",
];
