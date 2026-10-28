import { SUBDOMAINS } from "@/lib/topics";
import type { AnalogyWorld } from "@/lib/analogy/worlds";
import rawAnalogies from "@/data/analogies.json";

/** The track this feature is scoped to, for now. */
export const ANALOGY_TRACK = "Mathematics for ML & DL";

export type AnalogyQuizQuestion = {
  q: string;
  options: string[];
  /** index into `options` */
  answer: number;
  explanation: string;
};

export type AnalogyEntry = {
  topicId: string;
  world: AnalogyWorld;
  analogy: string;
  definition: string;
  /** Mandatory: where the analogy stops being true. Keeps the learning honest. */
  breaks: string;
  quiz: AnalogyQuizQuestion[];
  reviewed: boolean;
  source: string;
};

const ENTRIES = rawAnalogies as AnalogyEntry[];

const byKey = new Map<string, AnalogyEntry>();
for (const e of ENTRIES) byKey.set(`${e.topicId}:${e.world}`, e);

/** Every topic (slug + title) in the Mathematics-for-ML track — the only topics this feature covers. */
export const ANALOGY_TOPICS: { slug: string; title: string; subdomain: string }[] = SUBDOMAINS.filter(
  (s) => s.track === ANALOGY_TRACK
).flatMap((s) => s.topics.map((t) => ({ slug: t.slug, title: t.title, subdomain: s.name })));

const ANALOGY_SLUGS = new Set(ANALOGY_TOPICS.map((t) => t.slug));

/** True if a topic slug is in scope for analogy mode (Mathematics-for-ML track). */
export function hasAnalogy(slug: string): boolean {
  return ANALOGY_SLUGS.has(slug);
}

/** The analogy card for a topic + world, or undefined if none authored. */
export function getAnalogy(topicId: string, world: AnalogyWorld): AnalogyEntry | undefined {
  return byKey.get(`${topicId}:${world}`);
}

/** All entries (for the review page), in topic-then-world order. */
export function allAnalogies(): AnalogyEntry[] {
  return ENTRIES;
}
