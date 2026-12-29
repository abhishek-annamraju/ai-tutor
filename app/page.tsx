"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MasteryRing } from "@/components/ui/ProgressBar";
import { NivaraColony } from "@/components/home/NivaraColony";
import { ColonyPanel } from "@/components/home/ColonyPanel";
import { BuiltBanner } from "@/components/home/BuiltBanner";
import { Niv } from "@/components/ui/Niv";
import { PlanetBackdrop } from "@/components/ui/PlanetBackdrop";
import { useActivePlanet } from "@/lib/planet-store";
import { MASTERY_THRESHOLD, useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { CLUSTERS, CONCEPT_ORDER, getConcept } from "@/lib/concepts";
import { CHALLENGES } from "@/lib/challenges";
import { findSubTopic } from "@/lib/topics";
import { BIOTECH_TOPIC_COUNT, BIOTECH_TRACKS, isBiotechSlug } from "@/lib/biotech/topics";
import { nextInTrack } from "@/lib/programs";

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

  const featuredChallenge = CHALLENGES[0];

  // The first concept whose lesson isn't done yet — the one clear "next step". Keyed on the lesson
  // (understanding, set by "Mark as understood") rather than overall mastery, so finishing a lesson
  // actually advances "next up" instead of it staying stuck on Vectors until Challenge+Interview are done.
  const nextUpSlug = mounted
    ? CONCEPT_ORDER.find((slug) => (concepts[slug]?.understanding ?? 0) < 70) ?? CONCEPT_ORDER[0]
    : CONCEPT_ORDER[0];
  const nextUp = getConcept(nextUpSlug)!;
  const nextUpCluster = CLUSTERS.find((c) => c.id === nextUp.cluster)!;

  // Someone whose last lesson was biotech gets that track's next topic instead.
  const biotechTrack = mounted && lastSlug && isBiotechSlug(lastSlug) ? findSubTopic(lastSlug)?.subdomain.track : undefined;
  const biotechNext = biotechTrack ? nextInTrack(biotechTrack, concepts, lastSlug) : undefined;
  const cta = biotechNext
    ? { slug: biotechNext.slug, label: biotechNext.title, emoji: "🧬", area: biotechTrack!, returning: true }
    : { slug: nextUp.slug, label: nextUp.shortLabel, emoji: nextUp.emoji, area: nextUpCluster.label, returning: !!lastSlug && mounted };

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
        data-tour="hero"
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
              <span aria-hidden="true">{cta.emoji}</span>{" "}
              {cta.returning ? `Next build · ${cta.area}` : `Touchdown · ${cta.area}`}
            </Pill>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              You&apos;ve crash-landed on {planet.name}.
            </h1>
            <p className="mt-4 text-lg text-white/90 text-balance">{planet.blurb}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link href={`/learn/${cta.slug}`} data-tour="start-building">
                <Button variant="light">
                  {cta.returning ? `Continue building: ${cta.label}` : `Start building: ${cta.label}`} →
                </Button>
              </Link>
              <Link href="/library" className="text-sm text-white/80 underline-offset-4 hover:underline">
                or browse all {(1760 + BIOTECH_TOPIC_COUNT).toLocaleString()} topics
              </Link>
            </div>
          </div>

          {/* Niv greets you into the world */}
          <div className="hidden shrink-0 flex-col items-center lg:flex">
            <span className="mb-2 rounded-2xl border border-accent/30 bg-black/40 px-3 py-1.5 text-sm text-white/90 backdrop-blur">
              Hey Explorer! Ready for today&apos;s mission?
            </span>
            <Niv emotion="greeting" size={168} decorative={false} />
          </div>
        </div>

        {/* Your stats — all in the header card, so progress lives with the primary CTA instead of a separate section */}
        <div data-tour="stats" className="relative mt-8 grid grid-cols-2 gap-3 border-t border-white/20 pt-6 sm:grid-cols-3 lg:grid-cols-6">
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

      {/* Celebrates what was just built after "Mark as understood", then points to the next lesson. */}
      <Suspense fallback={null}>
        <BuiltBanner />
      </Suspense>

      {/* Your path */}
      <motion.section
        id="your-colony"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mt-10 scroll-mt-20"
      >
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Your colony</h2>
          <Link href="/learn" className="text-sm text-accent hover:underline">
            View all concepts →
          </Link>
        </div>
        <Suspense fallback={<NivaraColony />}>
          <ColonyPanel />
        </Suspense>
        <p className="mt-3 text-sm text-muted">
          This is your current area — one building per subdomain, and each building rises part by part as you master its
          topics. Hover a building to see its progress, click to build the next part. Use the area dropdown above to switch
          tracks.
        </p>
      </motion.section>

      {/* Practice */}
      <motion.section variants={stagger} initial="hidden" animate="show" className="mt-10">
        <h2 className="mb-4 text-lg font-semibold">More to explore</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <motion.div variants={fadeUp} whileHover={{ y: -4 }} className="sm:col-span-2">
            <Link href="/biotech">
              <Card accent="accent" className="h-full transition-shadow hover:shadow-lg">
                <Pill tone="accent">🧬 New program</Pill>
                <p className="mt-2 font-medium">Biotech &amp; Drug Discovery</p>
                <p className="mt-1 text-sm text-muted">
                  {BIOTECH_TOPIC_COUNT.toLocaleString()} plain-language lessons in {BIOTECH_TRACKS.length} tracks, from DNA to approved medicines.
                </p>
              </Card>
            </Link>
          </motion.div>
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
