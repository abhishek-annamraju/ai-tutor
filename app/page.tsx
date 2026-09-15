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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-shadow flex flex-col gap-6 rounded-3xl border border-border bg-surface p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="max-w-2xl">
          <Pill tone="accent">Learning Lab · V0</Pill>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Understand ML, DL, and AI —{" "}
            <span className="bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-transparent">
              not just memorize it.
            </span>
          </h1>
          <p className="mt-4 text-lg text-muted text-balance">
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
        </div>

        <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-border bg-surface-2 px-8 py-6">
          <MasteryRing value={overallMastery} size={72} />
          <p className="text-sm text-muted">
            overall
            <br />
            mastery
          </p>
        </div>
      </motion.div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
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

        {featuredChallenge && (
          <Link href={`/challenge/${featuredChallenge.id}`}>
            <Card className="h-full transition-colors hover:border-danger/50">
              <Pill tone="danger">Today&apos;s challenge</Pill>
              <p className="mt-2 font-medium">{featuredChallenge.title}</p>
              <p className="mt-1 text-sm text-muted">{featuredChallenge.scenario}</p>
            </Card>
          </Link>
        )}

        <Link href="/interview">
          <Card className="h-full transition-colors hover:border-accent/50">
            <Pill tone="accent">Practice</Pill>
            <p className="mt-2 font-medium">Interview mode</p>
            <p className="mt-1 text-sm text-muted">
              Explain a concept in your own words and get graded like a real interview.
            </p>
          </Card>
        </Link>
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Your journey</h2>
          <Link href="/learn" className="text-sm text-accent hover:underline">
            View all concepts →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {CLUSTERS.map((cluster) => {
            const clusterConcepts = getClusterConcepts(cluster.id);
            const avg = mounted
              ? Math.round(
                  clusterConcepts.reduce((sum, c) => sum + (concepts[c.slug]?.overall ?? 0), 0) /
                    clusterConcepts.length
                )
              : 0;
            return (
              <Link key={cluster.id} href="/learn">
                <Card className="h-full transition-colors hover:border-accent/50">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{cluster.label}</span>
                    <span className="font-mono text-muted">{avg}%</span>
                  </div>
                  <ProgressBar value={avg} className="mt-3" />
                  <p className="mt-3 text-xs text-muted">{clusterConcepts.length} concepts</p>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
