import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import { parseDetails, type ParsedDetails } from "@/lib/biotech/parse";
import { buildQuestions, type QuizQuestion, type QuizTopic } from "@/lib/biotech/quiz";
import { BIOTECH_TRACKS } from "@/lib/biotech/topics";
import type { SubTopic } from "@/lib/topics";

/** Everything one biotech lesson page needs. Plain data, so it can cross the server → client boundary. */
export type BiotechLesson = {
  id: number;
  slug: string;
  title: string;
  track: { name: string; slug: string };
  subdomain: string;
  position: number;
  total: number;
  content: ParsedDetails;
  predict: QuizQuestion;
  check: QuizQuestion[];
  prev?: Pick<SubTopic, "slug" | "title">;
  next?: Pick<SubTopic, "slug" | "title">;
};

let cache: Map<number, ParsedDetails> | null = null;

/** Server-only: the parsed text of every row in data/biotech-curriculum.csv, by id. Read once per process. */
export function getBiotechContent(): Map<number, ParsedDetails> {
  if (cache) return cache;
  const raw = fs.readFileSync(path.join(process.cwd(), "data", "biotech-curriculum.csv"), "utf-8").replace(/^\uFEFF/, "");
  const { data } = Papa.parse<Record<string, string>>(raw, { header: true, skipEmptyLines: true });
  cache = new Map(data.map((row) => [Number(row.ID), parseDetails(row.Details)]));
  return cache;
}

/** Server-only: build the lesson for a slug, or undefined if it isn't a biotech topic. */
export function getBiotechLesson(slug: string): BiotechLesson | undefined {
  const track = BIOTECH_TRACKS.find((t) => t.topics.some((x) => x.slug === slug));
  if (!track) return undefined;
  const subdomain = track.subdomains.find((s) => s.topics.some((x) => x.slug === slug))!;
  const position = subdomain.topics.findIndex((t) => t.slug === slug);
  const topic = subdomain.topics[position];
  const inTrack = track.topics.findIndex((t) => t.slug === slug);

  const content = getBiotechContent();
  const quizTopic = (t: SubTopic): QuizTopic => {
    const c = content.get(t.id)!;
    return { id: t.id, title: t.title, analogy: c.analogy, remember: c.remember };
  };
  const link = (t?: SubTopic) => t && { slug: t.slug, title: t.title };

  return {
    id: topic.id,
    slug,
    title: topic.title,
    track: { name: track.name, slug: track.slug },
    subdomain: subdomain.name,
    position: position + 1,
    total: subdomain.topics.length,
    content: content.get(topic.id)!,
    ...buildQuestions(quizTopic(topic), subdomain.topics.map(quizTopic), track.topics.map(quizTopic)),
    prev: link(track.topics[inTrack - 1]),
    next: link(track.topics[inTrack + 1]),
  };
}
