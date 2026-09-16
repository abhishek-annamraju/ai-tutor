import { notFound } from "next/navigation";
import { CONCEPT_ORDER, getConcept } from "@/lib/concepts";
import { getCurriculumRow } from "@/lib/curriculum";
import { TopicView } from "@/components/learn/TopicView";

export function generateStaticParams() {
  return CONCEPT_ORDER.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">) {
  const { slug } = await params;
  const concept = getConcept(slug);
  return { title: concept ? `${concept.title} — Learning Lab` : "Learning Lab" };
}

export default async function TopicPage({ params }: PageProps<"/learn/[slug]">) {
  const { slug } = await params;
  const concept = getConcept(slug);
  if (!concept) notFound();

  const csvRow = getCurriculumRow(concept.csvId);

  // Keyed on slug so navigating prev/next fully remounts the view — otherwise the App Router
  // reuses this component across param changes and local UI state (stepper step, "Got it"
  // checkboxes) would incorrectly carry over from the previous concept.
  return <TopicView key={slug} concept={concept} csvRow={csvRow} />;
}
