import { BIOTECH_TRACKS, isBiotechSlug, isBiotechTrack, kebab } from "@/lib/biotech/topics";
import { STRUCTURE_TRACKS, findSubTopic, subdomainsForTrack, type SubTopic, type Subdomain } from "@/lib/topics";
import { masteryBuckets, type ConceptMastery } from "@/lib/mastery";

/** Top level of the curriculum: a program is a family of tracks. The learner works in one at a time. */
export type ProgramId = "ai-ml" | "biotech";
export type Program = {
  id: ProgramId;
  name: string;
  /** for tight spots like the nav */
  short: string;
  emoji: string;
  blurb: string;
  /** where "all lessons" lives */
  browse: string;
};

export const PROGRAMS: Record<ProgramId, Program> = {
  "ai-ml": {
    id: "ai-ml",
    name: "AI & Machine Learning",
    short: "AI & ML",
    emoji: "🤖",
    blurb: "From vectors and gradients to neural networks, language models and agents.",
    browse: "/tracks",
  },
  biotech: {
    id: "biotech",
    name: "Biotech & Drug Discovery",
    short: "Biotech",
    emoji: "🧬",
    blurb: "From how DNA becomes protein to how a medicine reaches a patient. No biology background needed.",
    browse: "/biotech",
  },
};
export const PROGRAM_IDS: ProgramId[] = ["ai-ml", "biotech"];

export function programOf(track: string): ProgramId {
  return isBiotechTrack(track) ? "biotech" : "ai-ml";
}

export function programOfSlug(slug: string): ProgramId {
  return isBiotechSlug(slug) ? "biotech" : "ai-ml";
}

/** Which program a page belongs to; undefined for shared pages like Home and sign-in. */
export function programForPath(pathname: string): ProgramId | undefined {
  const [root, slug] = pathname.split("/").filter(Boolean);
  if (root === "biotech") return "biotech";
  if (root === "learn") return slug ? programOfSlug(slug) : "ai-ml";
  if (["tracks", "challenge", "checkpoint", "interview", "library"].includes(root)) return "ai-ml";
  return undefined;
}

export function tracksInProgram(id: ProgramId): string[] {
  return [...STRUCTURE_TRACKS].filter((t) => programOf(t) === id);
}

export type Track = { program: ProgramId; name: string; slug: string; number: number; subdomains: Subdomain[]; topics: SubTopic[] };

export const TRACKS: Record<ProgramId, Track[]> = {
  "ai-ml": tracksInProgram("ai-ml").map((name, i) => {
    const subdomains = subdomainsForTrack(name);
    return { program: "ai-ml", name, slug: kebab(name), number: i + 1, subdomains, topics: subdomains.flatMap((s) => s.topics) };
  }),
  biotech: BIOTECH_TRACKS.map((t) => ({ ...t, program: "biotech" })),
};

/** The track a lesson belongs to (its first, for the few AI topics that sit in two). */
export function trackOfSlug(slug: string): Track | undefined {
  const name = findSubTopic(slug)?.subdomain.track;
  return name ? TRACKS[programOf(name)].find((t) => t.name === name) : undefined;
}

/** Slugs of every written lesson in a program. A few AI topics sit in two tracks; each counts once. */
export function lessonsInProgram(id: ProgramId): string[] {
  return [
    ...new Set(
      tracksInProgram(id).flatMap((t) => subdomainsForTrack(t).flatMap((s) => s.topics.filter((x) => x.hasLesson).map((x) => x.slug)))
    ),
  ];
}

type Concepts = Record<string, ConceptMastery>;

export function isLearned(concepts: Concepts, slug: string): boolean {
  return masteryBuckets(concepts[slug]).learn >= 100;
}

/** The lesson last opened in a program — so switching away and back resumes in the same place. */
export function lastVisitedIn(id: ProgramId, concepts: Concepts): string | undefined {
  let last: string | undefined;
  for (const [slug, m] of Object.entries(concepts)) {
    if (!m.lastVisited || programOfSlug(slug) !== id || !findSubTopic(slug)) continue;
    if (!last || m.lastVisited > concepts[last].lastVisited!) last = slug;
  }
  return last;
}

/** The track being worked on in a program: that of the last lesson opened, else the first track. */
export function activeTrack(id: ProgramId, concepts: Concepts): string {
  const last = lastVisitedIn(id, concepts);
  return (last && findSubTopic(last)?.subdomain.track) || tracksInProgram(id)[0];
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

/** What to do next in a program: carry on in the active track, then the first track with anything left. */
export function nextInProgram(id: ProgramId, concepts: Concepts): { topic: SubTopic; track: string } | undefined {
  const track = activeTrack(id, concepts);
  for (const t of [track, ...tracksInProgram(id)]) {
    const topic = nextInTrack(t, concepts, t === track ? lastVisitedIn(id, concepts) : undefined);
    if (topic) return { topic, track: t };
  }
  return undefined;
}
