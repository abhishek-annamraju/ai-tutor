"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar, MasteryRing } from "@/components/ui/ProgressBar";
import { useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { CLUSTERS, CONCEPT_ORDER, getClusterConcepts, getConcept } from "@/lib/concepts";
import { CHALLENGES } from "@/lib/challenges";

export default function HomePage() {
  const mounted = useHasMounted();
  const concepts = useMasteryStore((s) => s.concepts);
  const lastSlug = useMasteryStore((s) => s.lastConceptSlug);

  const lastConcept = lastSlug ? getConcept(lastSlug) : undefined;
  const lastMastery = lastSlug ? concepts[lastSlug]?.overall ?? 0 : 0;
  const featuredChallenge = CHALLENGES[0];

  const overallMastery = mounted
    ? Math.round(
        CONCEPT_ORDER.reduce((sum, slug) => sum + (concepts[slug]?.overall ?? 0), 0) / CONCEPT_ORDER.length
      )
    : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Pill tone="accent">Learning Lab · V0</Pill>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Understand ML, DL, and AI —{" "}
          <span className="bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-transparent">
            not just memorize it.
          </span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted text-balance">
          Every concept runs the same loop: why it matters, the intuition, a visualization you actually control, a
          tutor you can question, and a real diagnosis to run when something breaks.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={lastConcept ? `/learn/${lastConcept.slug}` : "/learn/vectors"}>
            <Button>{lastConcept ? "Continue learning" : "Start with Vectors"}</Button>
          </Link>
          <Link href="/library">
            <Button variant="secondary">Browse all 1,760 topics</Button>
          </Link>
        </div>
      </motion.div>

      <div className="mt-14 grid gap-4 sm:grid-cols-[1.3fr_1fr]">
        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Continue learning</p>
          {lastConcept ? (
            <div className="mt-3 flex items-center gap-4">
              <MasteryRing value={lastMastery} />
              <div>
                <p className="font-medium">{lastConcept.title}</p>
                <Link href={`/learn/${lastConcept.slug}`} className="text-sm text-accent hover:underline">
                  Jump back in →
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-3">
              <p className="text-sm text-muted">You haven&apos;t started yet — Vectors is the natural first stop.</p>
              <Link href="/learn/vectors" className="mt-2 inline-block text-sm text-accent hover:underline">
                Start now →
              </Link>
            </div>
          )}
        </Card>

        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Overall mastery</p>
          <div className="mt-3 flex items-center gap-4">
            <MasteryRing value={overallMastery} />
            <p className="text-sm text-muted">across all 12 V0 concepts</p>
          </div>
        </Card>
      </div>

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-semibold">Your journey</h2>
        <div className="space-y-4">
          {CLUSTERS.map((cluster) => {
            const clusterConcepts = getClusterConcepts(cluster.id);
            const avg = mounted
              ? Math.round(
                  clusterConcepts.reduce((sum, c) => sum + (concepts[c.slug]?.overall ?? 0), 0) /
                    clusterConcepts.length
                )
              : 0;
            return (
              <Card key={cluster.id}>
                <div className="flex items-center justify-between text-sm">
                  <Link href="/learn" className="font-medium hover:text-accent">
                    {cluster.label}
                  </Link>
                  <span className="font-mono text-muted">{avg}%</span>
                </div>
                <ProgressBar value={avg} className="mt-2" />
              </Card>
            );
          })}
        </div>
      </section>

      {featuredChallenge && (
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">Today&apos;s challenge</h2>
          <Link href={`/challenge/${featuredChallenge.id}`}>
            <Card className="border-danger/30 transition-colors hover:border-danger/60">
              <Pill tone="danger">Model failure</Pill>
              <p className="mt-2 font-medium">{featuredChallenge.title}</p>
              <p className="mt-1 text-sm text-muted">{featuredChallenge.scenario}</p>
            </Card>
          </Link>
        </section>
      )}
    </div>
  );
}
