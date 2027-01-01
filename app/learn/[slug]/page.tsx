import { notFound } from "next/navigation";
import { CONCEPT_ORDER, getConcept } from "@/lib/concepts";
import { getCurriculumRow } from "@/lib/curriculum";
import { TopicView } from "@/components/learn/TopicView";
import { ExpansionTopicView } from "@/components/learn/ExpansionTopicView";
import { NotesLessonView } from "@/components/notes/NotesLessonView";
import { TOPIC_LESSONS, getTopicLesson } from "@/lib/topicLessons";
import { getBiotechLesson } from "@/lib/biotech/lesson";
import { getAiNotes, getAiNotesLesson } from "@/lib/ai-notes";
import { BIOTECH_TRACKS } from "@/lib/biotech/topics";

const getNotesLesson = (slug: string) => getBiotechLesson(slug) ?? getAiNotesLesson(slug);

export function generateStaticParams() {
  const biotech = BIOTECH_TRACKS.flatMap((t) => t.topics.map((x) => x.slug));
  return [...CONCEPT_ORDER, ...Object.keys(TOPIC_LESSONS), ...getAiNotes().keys(), ...biotech].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">) {
  const { slug } = await params;
  const concept = getConcept(slug);
  if (concept) return { title: `${concept.title} — Learning Lab` };
  const lesson = getTopicLesson(slug) ?? getNotesLesson(slug);
  return { title: lesson ? `${lesson.title} — Learning Lab` : "Learning Lab" };
}

export default async function TopicPage({ params }: PageProps<"/learn/[slug]">) {
  const { slug } = await params;

  const concept = getConcept(slug);
  if (concept) {
    const csvRow = getCurriculumRow(concept.csvId);
    // Keyed on slug so navigating prev/next fully remounts the view (see note below).
    return <TopicView key={slug} concept={concept} csvRow={csvRow} />;
  }

  const lesson = getTopicLesson(slug);
  if (lesson) return <ExpansionTopicView key={slug} lesson={lesson} />;

  const notes = getNotesLesson(slug);
  if (notes) return <NotesLessonView key={slug} lesson={notes} />;

  notFound();
}
