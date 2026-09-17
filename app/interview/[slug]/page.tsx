import { notFound } from "next/navigation";
import { CONCEPT_ORDER, getConcept } from "@/lib/concepts";
import { getInterviewQuiz, getDeepDiveQuestion } from "@/lib/interview";
import { InterviewSession } from "@/components/interview/InterviewSession";

export function generateStaticParams() {
  return CONCEPT_ORDER.map((slug) => ({ slug }));
}

export default async function InterviewConceptPage({ params }: PageProps<"/interview/[slug]">) {
  const { slug } = await params;
  const concept = getConcept(slug);
  const quiz = getInterviewQuiz(slug);
  if (!concept || !quiz) notFound();
  const deepDive = getDeepDiveQuestion(slug);
  return <InterviewSession quiz={quiz} deepDive={deepDive} />;
}
