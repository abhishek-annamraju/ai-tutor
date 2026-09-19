"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MasteryRing } from "@/components/ui/ProgressBar";
import { NivaraColony } from "@/components/home/NivaraColony";
import { SubdomainStructures } from "@/components/world/SubdomainStructures";
import { PlanetBackdrop } from "@/components/ui/PlanetBackdrop";
import { useActivePlanet } from "@/lib/planet-store";
import { MASTERY_THRESHOLD, useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { CLUSTERS, CONCEPT_ORDER, getConcept } from "@/lib/concepts";
import { STRUCTURE_TRACKS } from "@/lib/topics";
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
  const planet = useActivePlanet();
  const concepts = useMasteryStore((s) => s.concepts);
  const completions = useMasteryStore((s) => s.completions);
  const lastSlug = useMasteryStore((s) => s.lastConceptSlug);

  // Captured once via a lazy initializer (the sanctioned escape hatch for a one-time impure
  // read) rather than called inline during render, per React's rule against impure renders.
  const [now] = useState(() => Date.now());

  const lastConcept = lastSlug ? getConcept(lastSlug) : undefined;
  const featuredChallenge = CHALLENGES[0];

  // The first concept in the curriculum order that isn't yet mastered — the one clear "next step".
  const nextUpSlug = mounted
    ? CONCEPT_ORDER.find((slug) => (concepts[slug]?.overall ?? 0) < MASTERY_THRESHOLD) ?? CONCEPT_ORDER[0]
    : CONCEPT_ORDER[0];
  const nextUp = getConcept(nextUpSlug)!;
  const nextUpCluster = CLUSTERS.find((c) => c.id === nextUp.cluster)!;

  const overallMastery = mounted
    ? Math.round(
        CONCEPT_ORDER.reduce((sum, slug) => sum + (concepts[slug]?.overall ?? 0), 0) / CONCEPT_ORDER.length
      )
    : 0;

  // "Learning" mastery isolates the hands-on dimensions (understanding/visual intuition/application)
  // from the assessment dimensions (checkpoint/interview) that overallMastery also blends in.
  const learningMastery = mounted
    ? Math.round(
        CONCEPT_ORDER.reduce((sum, slug) => {
          const c = concepts[slug];
          return sum + (c ? (c.understanding + c.visualIntuition + c.application) / 3 : 0);
        }, 0) / CONCEPT_ORDER.length
      )
    : 0;

  const interviewReady = mounted
    ? Math.round(
        CONCEPT_ORDER.reduce((sum, slug) => sum + (concepts[slug]?.interview ?? 0), 0) / CONCEPT_ORDER.length
      )
    : 0;

  const masteredCount = mounted
    ? CONCEPT_ORDER.filter((slug) => (concepts[slug]?.overall ?? 0) >= MASTERY_THRESHOLD).length
    : 0;

  const minutesRemaining = CONCEPT_ORDER.reduce((sum, slug) => {
    const c = getConcept(slug)!;
    return mounted && (concepts[slug]?.overall ?? 0) >= MASTERY_THRESHOLD ? sum : sum + c.readMinutes;
  }, 0);

  // Real, forward-looking pace — counts concepts newly mastered in the last 7 days from the
  // completions log. No history existed before this shipped, so it reads as "just getting
  // started" rather than a fabricated number until that log has something in it.
  const weeklyPace = mounted
    ? Object.values(completions).filter(
        (ts): ts is number => ts !== undefined && now - ts < 7 * 24 * 60 * 60 * 1000
      ).length
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl p-8 text-white sm:p-12"
        style={{ background: "#071522" }}
      >
        {/* Photoreal planet base layer — the world you wake into */}
        <div className="pointer-events-none absolute inset-0">
          <PlanetBackdrop image={planet.hero.image} gradient={planet.gradient} />
        </div>
        {/* Legibility scrim so the copy and stat tiles read against the panorama */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(150deg, rgba(4,9,14,0.88) 0%, rgba(4,9,14,0.6) 46%, rgba(4,9,14,0.34) 78%, rgba(4,9,14,0.28) 100%)",
          }}
        />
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
            <Pill tone="light">
              <span aria-hidden="true">{nextUp.emoji}</span>{" "}
              {lastConcept ? `Next build · ${nextUpCluster.label}` : `Touchdown · ${nextUpCluster.label}`}
            </Pill>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              You&apos;ve crash-landed on {planet.name}.
            </h1>
            <p className="mt-4 text-lg text-white/90 text-balance">{planet.blurb}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link href={`/learn/${nextUp.slug}`}>
                <Button variant="light">
                  {lastConcept ? `Continue building: ${nextUp.shortLabel}` : `Start building: ${nextUp.shortLabel}`} →
                </Button>
              </Link>
              <Link href="/library" className="text-sm text-white/80 underline-offset-4 hover:underline">
                or browse all 1,760 topics
              </Link>
            </div>
          </div>
        </div>

        {/* Your stats — all in the header card, so progress lives with the primary CTA instead of a separate section */}
        <div className="relative mt-8 grid grid-cols-2 gap-3 border-t border-white/20 pt-6 sm:grid-cols-3 lg:grid-cols-6">
          <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-black/40 px-3 py-4 text-center backdrop-blur-sm">
            <MasteryRing value={overallMastery} size={48} />
            <p className="text-xs text-white/90">colony integrity</p>
          </div>
          <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-black/40 px-3 py-4 text-center backdrop-blur-sm">
            <MasteryRing value={learningMastery} size={48} />
            <p className="text-xs text-white/90">learning mastery</p>
          </div>
          <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-black/40 px-3 py-4 text-center backdrop-blur-sm">
            <MasteryRing value={interviewReady} size={48} />
            <p className="text-xs text-white/90">interview ready</p>
          </div>
          <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-black/40 px-3 py-4 text-center backdrop-blur-sm">
            <p className="text-xl font-semibold">
              {masteredCount}
              <span className="text-sm text-white/70">/{CONCEPT_ORDER.length}</span>
            </p>
            <p className="text-xs text-white/90">systems online</p>
          </div>
          <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-black/40 px-3 py-4 text-center backdrop-blur-sm">
            <p className="text-xl font-semibold">
              ~{minutesRemaining}
              <span className="text-sm text-white/70"> min</span>
            </p>
            <p className="text-xs text-white/90">left to launch</p>
          </div>
          <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-black/40 px-3 py-4 text-center backdrop-blur-sm">
            {weeklyPace > 0 ? (
              <p className="text-xl font-semibold">{weeklyPace}</p>
            ) : (
              <p className="text-xs font-medium">Just getting started</p>
            )}
            <p className="text-xs text-white/90">mastered this week</p>
          </div>
        </div>
      </motion.div>

      {/* Your path */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mt-10"
      >
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Your colony</h2>
          <Link href="/learn" className="text-sm text-accent hover:underline">
            View all concepts →
          </Link>
        </div>
        <NivaraColony nextUpSlug={nextUpSlug} />
        <p className="mt-3 text-sm text-muted">
          Each structure above is one of the twelve showcase concepts. It rises from bare plot to fully operational as you
          master it — hover a marker to see what it is, click to build it.{" "}
          <Link href="/world" className="text-accent hover:underline">
            Survey the whole world →
          </Link>
        </p>

        {/* District structures — the scalable Part-B model, so every subdomain topic you master surfaces
            here too (not just the twelve showcase systems in the panorama above). */}
        <div className="mt-8 rounded-2xl border border-border bg-surface/40 p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold">Structures rising in your districts</h3>
            <Link href="/world" className="shrink-0 text-sm text-accent hover:underline">
              Open the world map →
            </Link>
          </div>
          <p className="mt-1 text-sm text-muted">
            Each activated subdomain is its own structure that gains a part every time you master one of its topics.
          </p>
          {[...STRUCTURE_TRACKS].map((track) => (
            <div key={track} className="mt-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{track}</p>
              <SubdomainStructures track={track} hideIntro />
            </div>
          ))}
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
                <Pill tone="accent-2">🎯 Interview-Prep</Pill>
                <p className="mt-2 font-medium">Explain it like the interview depends on it</p>
                <p className="mt-1 text-sm text-muted">
                  Quick MCQ rounds for every concept, instantly graded — plus deep-dive questions where they exist.
                </p>
              </Card>
            </Link>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
}
