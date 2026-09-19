import { STRUCTURE_TRACKS, findSubTopic, type Subdomain } from "@/lib/topics";

/** The world's fiction: a planet the learner awakens by mastering AI/ML, guided by the colony AI. */
export const WORLD_NAME = "Nivara";
export const TUTOR_NAME = "Veda";

/**
 * The colony scene shows a single "area" — the track the learner is currently building. Each subdomain
 * in that track is one building, and each of its topics is one part of that building (see the colony
 * scene in components/home/NivaraColony.tsx and docs/STRUCTURE_SCALING.md).
 */
export function getActiveArea(lastSlug?: string): string {
  const tracks = [...STRUCTURE_TRACKS];
  const fallback = tracks[0];
  if (lastSlug) {
    const found = findSubTopic(lastSlug);
    if (found && STRUCTURE_TRACKS.has(found.subdomain.track)) return found.subdomain.track;
  }
  return fallback;
}

/** A building's silhouette family and accent colour, so the subdomains in an area read as distinct. */
export type BuildingKind = "habitat" | "observatory" | "civic" | "solar" | "reactor" | "skyscraper";
export type BuildingStyle = { kind: BuildingKind; accent: string; label: string };

/** Human name for each archetype, shown as the "what is this" tag under each building. */
const KIND_LABEL: Record<BuildingKind, string> = {
  habitat: "Habitat",
  observatory: "Observatory",
  civic: "Civic hall",
  solar: "Solar array",
  reactor: "Reactor",
  skyscraper: "Signal spire",
};

// Subdomains are matched to distinct rich archetypes; topic counts influence the pick (the 15-topic
// Optimization gets the tall skyscraper, the 5-topic Similarity & Distance the compact observatory).
const STYLE_BY_SLUG: Record<string, { kind: BuildingKind; accent: string }> = {
  "linear-algebra": { kind: "habitat", accent: "#7adcf2" },
  "similarity-distance": { kind: "observatory", accent: "#9cc7d6" },
  probability: { kind: "civic", accent: "#a6d98b" },
  "information-theory": { kind: "solar", accent: "#8fe0b0" },
  calculus: { kind: "reactor", accent: "#f3b562" },
  optimization: { kind: "skyscraper", accent: "#c6a6f2" },
};
const KIND_CYCLE: BuildingKind[] = ["habitat", "observatory", "civic", "solar", "reactor", "skyscraper"];

/** Style for a subdomain building — known subdomains get a hand-picked look, others cycle for variety. */
export function buildingStyle(sub: Subdomain, index: number): BuildingStyle {
  const base = STYLE_BY_SLUG[sub.slug] ?? { kind: KIND_CYCLE[index % KIND_CYCLE.length], accent: "#7adcf2" };
  return { ...base, label: KIND_LABEL[base.kind] };
}

/**
 * Ground positions for N buildings across the panorama (scene space is 2000×667, matching
 * /…/colony.webp). Rather than one straight diagonal, buildings alternate between a nearer (front,
 * lower, larger) and a farther (back, higher, smaller) row so the settlement zig-zags and the journey
 * path winds between them. Works for any building count.
 */
export function buildingLayout(count: number): { x: number; y: number; scale: number }[] {
  return Array.from({ length: count }, (_, i) => {
    const t = count <= 1 ? 0.5 : i / (count - 1);
    const back = i % 2 === 1;
    return {
      x: 320 + t * 1380,
      y: (back ? 372 : 502) - t * 28,
      scale: (back ? 0.98 : 1.28) - t * 0.14,
    };
  });
}
