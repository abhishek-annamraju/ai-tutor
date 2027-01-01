import type { ParsedDetails } from "@/lib/notes/parse";
import { buildQuestions, type QuizQuestion, type QuizTopic } from "@/lib/notes/quiz";
import { trackOfSlug, type ProgramId } from "@/lib/programs";
import type { TopicVizKind } from "@/components/visualizations/TopicViz";
import type { LabKind } from "@/lib/biotech/labs";
import type { SubTopic } from "@/lib/topics";

/** Something to play with in the lesson: a biotech lab, or one of the AI & ML visualizations. */
export type Visual = { type: "lab"; kind: LabKind } | { type: "viz"; kind: TopicVizKind; focus: string };

/** A lesson written as labelled notes. Plain data, so it can cross the server → client boundary. */
export type NotesLesson = {
  slug: string;
  title: string;
  program: ProgramId;
  track: { name: string; slug: string };
  subdomain: string;
  position: number;
  total: number;
  content: ParsedDetails;
  predict: QuizQuestion;
  check: QuizQuestion[];
  visual?: Visual;
  prev?: Pick<SubTopic, "slug" | "title">;
  next?: Pick<SubTopic, "slug" | "title">;
};

/** Build a topic's lesson. `read` returns a topic's notes, or undefined if it isn't written as notes. */
export function buildNotesLesson(
  slug: string,
  read: (t: SubTopic) => ParsedDetails | undefined,
  visual?: Visual
): NotesLesson | undefined {
  const track = trackOfSlug(slug);
  const subdomain = track?.subdomains.find((s) => s.topics.some((t) => t.slug === slug));
  const topic = subdomain?.topics.find((t) => t.slug === slug);
  const content = topic && read(topic);
  if (!track || !subdomain || !topic || !content) return undefined;

  const quizTopics = (topics: SubTopic[]): QuizTopic[] =>
    topics.flatMap((t) => {
      const c = read(t);
      return c ? [{ id: t.id, title: t.title, analogy: c.analogy, remember: c.remember }] : [];
    });
  const open = track.topics.filter((t) => t.hasLesson);
  const at = open.findIndex((t) => t.slug === slug);
  const link = (t?: SubTopic) => t && { slug: t.slug, title: t.title };

  return {
    slug,
    title: topic.title,
    program: track.program,
    track: { name: track.name, slug: track.slug },
    subdomain: subdomain.name,
    position: subdomain.topics.indexOf(topic) + 1,
    total: subdomain.topics.length,
    content,
    ...buildQuestions(quizTopics([topic])[0], quizTopics(subdomain.topics), quizTopics(track.topics)),
    visual,
    prev: link(open[at - 1]),
    next: link(open[at + 1]),
  };
}
