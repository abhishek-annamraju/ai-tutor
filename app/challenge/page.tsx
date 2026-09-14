import Link from "next/link";
import { CHALLENGES } from "@/lib/challenges";
import { Card, Pill } from "@/components/ui/Card";

export const metadata = { title: "Challenges — Learning Lab" };

export default function ChallengeIndexPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-sm text-muted">Failure-based learning</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">Something went wrong. Fix it.</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Real debugging skill comes from diagnosing failures, not just answering questions correctly. Each challenge
        drops you into a broken model and asks you to figure out why.
      </p>

      <div className="mt-8 space-y-3">
        {CHALLENGES.map((c) => (
          <Link key={c.id} href={`/challenge/${c.id}`}>
            <Card className="transition-colors hover:border-accent/50">
              <Pill tone="danger" className="mb-2">
                Model failure
              </Pill>
              <p className="font-medium">{c.title}</p>
              <p className="mt-1 text-sm text-muted">{c.scenario}</p>
            </Card>
          </Link>
        ))}
        <Card className="border-dashed text-center text-sm text-muted">
          More failure scenarios ship as the curriculum grows past V0.
        </Card>
      </div>
    </div>
  );
}
