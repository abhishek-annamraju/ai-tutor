import Link from "next/link";
import { INTERVIEW_QUESTIONS } from "@/lib/interview";
import { Card, Pill } from "@/components/ui/Card";

export const metadata = { title: "Interview Practice — Learning Lab" };

export default function InterviewIndexPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-sm text-muted">Interview mode</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">Explain it like the interview depends on it.</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Answer in your own words. An AI evaluator grades conceptual understanding, technical accuracy, reasoning, and
        communication — and tells you exactly what you missed.
      </p>

      <div className="mt-8 space-y-3">
        {INTERVIEW_QUESTIONS.map((q) => (
          <Link key={q.id} href={`/interview/${q.id}`}>
            <Card className="transition-colors hover:border-accent/50">
              <Pill tone="accent" className="mb-2">
                {q.level}
              </Pill>
              <p className="font-medium">{q.prompt}</p>
            </Card>
          </Link>
        ))}
        <Card className="border-dashed text-center text-sm text-muted">
          More interview questions ship as the curriculum grows past V0.
        </Card>
      </div>
    </div>
  );
}
