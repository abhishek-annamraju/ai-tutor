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

  return <TopicView concept={concept} csvRow={csvRow} />;
}
