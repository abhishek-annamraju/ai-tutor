import { BIOTECH_TOPIC_COUNT, isBiotechTrack } from "@/lib/biotech/topics";
import { STRUCTURE_TRACKS, subdomainsForTrack, type SubTopic } from "@/lib/topics";
import { masteryBuckets, type ConceptMastery } from "@/lib/mastery";

/** Top level of the curriculum: a program is a family of tracks. */
export type ProgramId = "ai-ml" | "biotech";
export const PROGRAMS: { id: ProgramId; name: string }[] = [
  { id: "ai-ml", name: "AI & Machine Learning" },
  { id: "biotech", name: "Biotech & Drug Discovery" },
];

export { BIOTECH_TOPIC_COUNT };

export function programOf(track: string): ProgramId {
  return isBiotechTrack(track) ? "biotech" : "ai-ml";
}

export function tracksInProgram(id: ProgramId): string[] {
  return [...STRUCTURE_TRACKS].filter((t) => programOf(t) === id);
}

type Concepts = Record<string, ConceptMastery>;

export function isLearned(concepts: Concepts, slug: string): boolean {
  return masteryBuckets(concepts[slug]).learn >= 100;
}

/**
 * The next topic to learn in a track. Given the learner's current topic it carries on from there (that
 * topic itself if unfinished, else the ones after it, then wraps round); otherwise it's the first unlearned one.
 */
export function nextInTrack(track: string, concepts: Concepts, from?: string): SubTopic | undefined {
  const topics = subdomainsForTrack(track).flatMap((s) => s.topics);
  const at = Math.max(0, topics.findIndex((t) => t.slug === from));
  return [...topics.slice(at), ...topics.slice(0, at)].find((t) => t.hasLesson && !isLearned(concepts, t.slug));
}
