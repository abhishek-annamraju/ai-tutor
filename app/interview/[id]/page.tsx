import { notFound } from "next/navigation";
import { getInterviewQuestion, INTERVIEW_QUESTIONS } from "@/lib/interview";
import { InterviewView } from "@/components/interview/InterviewView";

export function generateStaticParams() {
  return INTERVIEW_QUESTIONS.map((q) => ({ id: q.id }));
}

export default async function InterviewQuestionPage({ params }: PageProps<"/interview/[id]">) {
  const { id } = await params;
  const question = getInterviewQuestion(id);
  if (!question) notFound();
  return <InterviewView question={question} />;
}
