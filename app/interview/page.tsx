import Link from "next/link";
import { CONCEPT_ORDER, getConcept } from "@/lib/concepts";
import { getInterviewQuiz, getDeepDiveQuestion } from "@/lib/interview";
import { Card, Pill } from "@/components/ui/Card";

export const metadata = { title: "Interview Practice — Learning Lab" };

export default function InterviewIndexPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-sm text-muted">Interview mode</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">Explain it like the interview depends on it.</h1>
      <p className="mt-3 max-w-2xl text-muted">
        A quick MCQ round for every concept, instantly graded — plus a bonus deep-dive question, graded by AI on
        understanding, accuracy, and reasoning, where one exists.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {CONCEPT_ORDER.map((slug) => {
          const concept = getConcept(slug)!;
          const quiz = getInterviewQuiz(slug);
          const hasDeepDive = !!getDeepDiveQuestion(slug);
          return (
            <Link key={slug} href={`/interview/${slug}`}>
              <Card className="h-full transition-colors hover:border-accent/50">
                <p className="font-medium">
                  <span aria-hidden="true">{concept.emoji}</span> {concept.title}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Pill tone="accent">{quiz?.questions.length ?? 0} questions</Pill>
                  {hasDeepDive && <Pill tone="accent-2">🎁 + deep dive</Pill>}
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
