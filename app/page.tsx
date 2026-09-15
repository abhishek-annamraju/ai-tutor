"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar, MasteryRing } from "@/components/ui/ProgressBar";
import { useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { ACCENT_CLASSES } from "@/lib/theme";
import { CLUSTERS, CONCEPT_ORDER, getClusterConcepts, getConcept } from "@/lib/concepts";
import { CHALLENGES } from "@/lib/challenges";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

export default function HomePage() {
  const mounted = useHasMounted();
  const concepts = useMasteryStore((s) => s.concepts);
  const lastSlug = useMasteryStore((s) => s.lastConceptSlug);

  const lastConcept = lastSlug ? getConcept(lastSlug) : undefined;
  const featuredChallenge = CHALLENGES[0];

  // The first concept in the curriculum order that isn't yet mastered — the one clear "next step".
  const nextUpSlug = mounted
    ? CONCEPT_ORDER.find((slug) => (concepts[slug]?.overall ?? 0) < 60) ?? CONCEPT_ORDER[0]
    : CONCEPT_ORDER[0];
  const nextUp = getConcept(nextUpSlug)!;

  const overallMastery = mounted
    ? Math.round(
        CONCEPT_ORDER.reduce((sum, slug) => sum + (concepts[slug]?.overall ?? 0), 0) / CONCEPT_ORDER.length
      )
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="hero-gradient relative overflow-hidden rounded-3xl p-8 text-white sm:p-12"
      >
        <motion.div
          className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-white/10 blur-3xl"
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="pointer-events-none absolute -bottom-20 left-1/3 size-72 rounded-full bg-white/10 blur-3xl"
          animate={{ y: [0, -16, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <Pill tone="light">Learning Lab · V0</Pill>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Understand ML, DL, and AI — not just memorize it.
            </h1>
            <p className="mt-4 text-lg text-white/85 text-balance">
              Every concept runs the same loop: why it matters, the intuition, a visualization you actually control,
              a tutor you can question, and a real diagnosis to run when something breaks.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link href={`/learn/${nextUp.slug}`}>
                <Button variant="light">
                  {lastConcept ? `Continue: ${nextUp.shortLabel}` : `Start with ${nextUp.shortLabel}`} →
                </Button>
              </Link>
              <Link href="/library" className="text-sm text-white/80 underline-offset-4 hover:underline">
                or browse all 1,760 topics
              </Link>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4 rounded-2xl bg-white/15 px-8 py-6 backdrop-blur">
            <MasteryRing value={overallMastery} size={72} />
            <p className="text-sm text-white/85">
              overall
              <br />
              mastery
            </p>
          </div>
        </div>
      </motion.div>

      {/* Your path */}
      <motion.section variants={stagger} initial="hidden" animate="show" className="mt-10">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Your path</h2>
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
            const isCurrent = clusterConcepts.some((c) => c.slug === nextUpSlug);
            const colors = ACCENT_CLASSES[cluster.accent];
            return (
              <motion.div key={cluster.id} variants={fadeUp} whileHover={{ y: -4 }}>
                <Link href={isCurrent ? `/learn/${nextUp.slug}` : "/learn"}>
                  <Card accent={cluster.accent} className="h-full transition-shadow hover:shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className={`grid size-10 place-items-center rounded-xl text-lg text-white ${colors.solid}`}>
                        {cluster.icon}
                      </span>
                      {isCurrent && (
                        <span className={`animate-pulse-ring rounded-full px-2.5 py-1 text-xs font-semibold text-white ${colors.solid}`}>
                          Continue here
                        </span>
                      )}
                    </div>
                    <p className="mt-3 font-semibold">{cluster.label}</p>
                    <p className="text-xs text-muted">{clusterConcepts.length} concepts</p>
                    <ProgressBar value={avg} className="mt-3" tone={cluster.accent} />
                    <p className="mt-1.5 text-right text-xs font-mono text-muted">{avg}%</p>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Practice */}
      <motion.section variants={stagger} initial="hidden" animate="show" className="mt-10">
        <h2 className="mb-4 text-lg font-semibold">More ways to practice</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {featuredChallenge && (
            <motion.div variants={fadeUp} whileHover={{ y: -4 }}>
              <Link href={`/challenge/${featuredChallenge.id}`}>
                <Card accent="danger" className="h-full transition-shadow hover:shadow-lg">
                  <Pill tone="danger">🔥 Today&apos;s challenge</Pill>
                  <p className="mt-2 font-medium">{featuredChallenge.title}</p>
                  <p className="mt-1 text-sm text-muted">{featuredChallenge.scenario}</p>
                </Card>
              </Link>
            </motion.div>
          )}

          <motion.div variants={fadeUp} whileHover={{ y: -4 }}>
            <Link href="/interview">
              <Card accent="accent-2" className="h-full transition-shadow hover:shadow-lg">
                <Pill tone="accent-2">🎯 Interview mode</Pill>
                <p className="mt-2 font-medium">Explain it like the interview depends on it</p>
                <p className="mt-1 text-sm text-muted">
                  Answer in your own words and get graded on understanding, accuracy, and reasoning.
                </p>
              </Card>
            </Link>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
}
