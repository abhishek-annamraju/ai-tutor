import index from "@/data/biotech-index.json";
import type { SubTopic, Subdomain } from "@/lib/topics";

/**
 * The Biotech & Drug Discovery curriculum's structure — 19 tracks, 162 subdomains, 1,900 topics.
 * Client-safe: only ids and titles (generated from data/biotech-curriculum.csv by
 * scripts/build-biotech-index.mjs). The lesson text is read on the server in lib/biotech/lesson.ts.
 */
export const BIOTECH_SLUG_PREFIX = "bio-";

export function kebab(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Titles repeat across tracks ("Human Cell Atlas" appears three times), so the CSV id keeps slugs unique. */
export function biotechSlug(id: number, title: string): string {
  return `${BIOTECH_SLUG_PREFIX}${id}-${kebab(title)}`;
}

export function isBiotechSlug(slug: string): boolean {
  return /^bio-\d+-/.test(slug);
}

export type BiotechTrack = { name: string; slug: string; number: number; subdomains: Subdomain[]; topics: SubTopic[] };

export const BIOTECH_TRACKS: BiotechTrack[] = index.map(({ track, subdomains }, i) => {
  const slug = kebab(track);
  const subs: Subdomain[] = subdomains.map((s) => ({
    name: s.name,
    slug: `${BIOTECH_SLUG_PREFIX}${slug}-${kebab(s.name)}`,
    track,
    topics: (s.topics as [number, string][]).map(([id, title]) => ({ id, title, slug: biotechSlug(id, title), hasLesson: true })),
  }));
  return { name: track, slug, number: i + 1, subdomains: subs, topics: subs.flatMap((s) => s.topics) };
});

export const BIOTECH_SUBDOMAINS: Subdomain[] = BIOTECH_TRACKS.flatMap((t) => t.subdomains);
export const BIOTECH_TOPIC_COUNT = BIOTECH_TRACKS.reduce((n, t) => n + t.topics.length, 0);

const BIOTECH_TRACK_NAMES = new Set(BIOTECH_TRACKS.map((t) => t.name));

export function isBiotechTrack(track: string): boolean {
  return BIOTECH_TRACK_NAMES.has(track);
}

export function getBiotechTrack(slug: string): BiotechTrack | undefined {
  return BIOTECH_TRACKS.find((t) => t.slug === slug);
}
