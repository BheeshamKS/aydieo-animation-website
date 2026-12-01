import "server-only";

import { readFileSync } from "node:fs";
import path from "node:path";

import { projectOrder, projectOverrides } from "@/content/projects";
import { media } from "@/lib/settings";

export type ProjectSource = {
  src: string;
  width: number;
  height: number;
  bytes: number;
};

export type Project = {
  slug: string;
  title: string;
  duration: number;
  width: number;
  height: number;
  aspect: number;
  tile: ProjectSource;
  full: ProjectSource;
  poster: ProjectSource;
};

type ManifestEntry = {
  slug: string;
  title: string;
  duration: number;
  width: number;
  height: number;
  aspect: number;
  tile: ProjectSource;
  full: ProjectSource;
  poster: ProjectSource;
};

const MANIFEST = path.join(process.cwd(), "public", "media", "projects", "manifest.json");

function orderEntries(entries: ManifestEntry[]): ManifestEntry[] {
  if (!projectOrder.length) return entries;
  const rank = new Map(projectOrder.map((slug, index) => [slug, index]));
  return [...entries].sort((a, b) => {
    const aRank = rank.get(a.slug) ?? Number.MAX_SAFE_INTEGER;
    const bRank = rank.get(b.slug) ?? Number.MAX_SAFE_INTEGER;
    return aRank - bRank;
  });
}

/** Reads the generated manifest. Returns an empty list before the media script has run. */
export function getProjects(): Project[] {
  let entries: ManifestEntry[] = [];
  try {
    entries = JSON.parse(readFileSync(MANIFEST, "utf8")) as ManifestEntry[];
  } catch {
    return [];
  }

  return orderEntries(entries).map((entry) => ({
    ...entry,
    title: projectOverrides[entry.slug]?.title ?? entry.title,
    tile: { ...entry.tile, src: media(entry.tile.src) },
    full: { ...entry.full, src: media(entry.full.src) },
    poster: { ...entry.poster, src: media(entry.poster.src) },
  }));
}
