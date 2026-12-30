"use client";

import { Suspense, useState, type ReactNode } from "react";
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
import { MASTERY_THRESHOLD, useMasteryStore, type ConceptMastery } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { CLUSTERS, CONCEPT_ORDER, getConcept } from "@/lib/concepts";
import { CHALLENGES } from "@/lib/challenges";
import { BIOTECH_SUBDOMAINS, BIOTECH_TOPIC_COUNT, BIOTECH_TRACKS } from "@/lib/biotech/topics";
import { PROGRAMS, activeTrack, isLearned, lastVisitedIn, nextInProgram, programOfSlug, type ProgramId } from "@/lib/programs";
import { useProgram } from "@/lib/program-store";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

type Concepts = Record<string, ConceptMastery>;
type NextLesson = { slug: string; label: string; emoji: string; area: string };
type Tile = { label: string } & ({ ring: number } | { value: ReactNode; of?: string });

/** The one clear "next step" in the program the learner is in. */
function nextLesson(program: ProgramId, concepts: Concepts): NextLesson {
  // AI & ML opens with the 12 flagship concepts. "Done" is the lesson itself (understanding, set by "Mark
  // as understood"), not overall mastery, which also waits for Challenge and Interview. Someone who has
  // moved on to another AI topic carries on from there instead.
  const last = lastVisitedIn(program, concepts);
  const flagship = CONCEPT_ORDER.find((slug) => (concepts[slug]?.understanding ?? 0) < 70);
  const next = nextInProgram(program, concepts);
  if (program === "ai-ml" && ((flagship && (!last || getConcept(last))) || !next)) {
    const c = getConcept(flagship ?? CONCEPT_ORDER[0])!;
    return { slug: c.slug, label: c.shortLabel, emoji: c.emoji, area: CLUSTERS.find((x) => x.id === c.cluster)!.label };
  }
  const { topic, track } = next ?? { topic: BIOTECH_TRACKS[0].topics[0], track: BIOTECH_TRACKS[0].name };
  return { slug: topic.slug, label: topic.title, emoji: PROGRAMS[program].emoji, area: track };
}

function aiTiles(concepts: Concepts): Tile[] {
  const average = (f: (c: ConceptMastery) => number) =>
    Math.round(CONCEPT_ORDER.reduce((sum, slug) => sum + (concepts[slug] ? f(concepts[slug]) : 0), 0) / CONCEPT_ORDER.length);
  const mastered = (slug: string) => (concepts[slug]?.overall ?? 0) >= MASTERY_THRESHOLD;
  const minutes = CONCEPT_ORDER.filter((slug) => !mastered(slug)).reduce((sum, slug) => sum + getConcept(slug)!.readMinutes, 0);
  return [
    { label: "colony integrity", ring: average((c) => c.overall) },
    // Only the hands-on dimensions, without the assessments that overall mastery blends in.
    { label: "learning mastery", ring: average((c) => (c.understanding + c.visualIntuition + c.application) / 3) },
    { label: "interview ready", ring: average((c) => c.interview) },
    { label: "systems online", value: CONCEPT_ORDER.filter(mastered).length, of: `/${CONCEPT_ORDER.length}` },
    { label: "left to launch", value: `~${minutes}`, of: " min" },
  ];
}

function biotechTiles(concepts: Concepts): Tile[] {
  const learned = (topics: { slug: string }[]) => topics.filter((t) => isLearned(concepts, t.slug)).length;
  const track = BIOTECH_TRACKS.find((t) => t.name === activeTrack("biotech", concepts))!;
  const all = BIOTECH_TRACKS.flatMap((t) => t.topics);
  return [
    { label: "of the program", ring: Math.round((learned(all) / all.length) * 100) },
    { label: "of this track", ring: Math.round((learned(track.topics) / track.topics.length) * 100) },
    { label: "lessons learned", value: learned(all).toLocaleString("en-US"), of: `/${all.length.toLocaleString("en-US")}` },
    { label: "structures finished", value: BIOTECH_SUBDOMAINS.filter((s) => learned(s.topics) === s.topics.length).length, of: `/${BIOTECH_SUBDOMAINS.length}` },
    { label: "tracks finished", value: BIOTECH_TRACKS.filter((t) => learned(t.topics) === t.topics.length).length, of: `/${BIOTECH_TRACKS.length}` },
  ];
}

export default function HomePage() {
  const mounted = useHasMounted();
  const planet = useActivePlanet();
  const program = useProgram();
  const stored = useMasteryStore((s) => s.concepts);
  const completions = useMasteryStore((s) => s.completions);
  const concepts = mounted ? stored : {};

  // Captured once via a lazy initializer (the sanctioned escape hatch for a one-time impure
  // read) rather than called inline during render, per React's rule against impure renders.
  const [now] = useState(() => Date.now());

  const featuredChallenge = CHALLENGES[0];
  const cta = nextLesson(program, concepts);
  const returning = !!lastVisitedIn(program, concepts);

  // Real, forward-looking pace — counts topics newly mastered in the last 7 days from the
  // completions log. No history existed before this shipped, so it reads as "just getting
  // started" rather than a fabricated number until that log has something in it.
  const thisWeek = mounted
    ? Object.entries(completions).filter(
        ([slug, ts]) => programOfSlug(slug) === program && ts !== undefined && now - ts < 7 * 24 * 60 * 60 * 1000
      ).length
    : 0;
  const tiles: Tile[] = [
    ...(program === "biotech" ? biotechTiles(concepts) : aiTiles(concepts)),
    { label: program === "biotech" ? "learned this week" : "mastered this week", value: thisWeek || <span className="text-xs font-medium">Just getting started</span> },
  ];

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
              {returning ? `Next build · ${cta.area}` : `Touchdown · ${cta.area}`}
            </Pill>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              You&apos;ve crash-landed on {planet.name}.
            </h1>
            <p className="mt-4 text-lg text-white/90 text-balance">{planet.blurb[program]}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link href={`/learn/${cta.slug}`} data-tour="start-building">
                <Button variant="light">
                  {returning ? `Continue building: ${cta.label}` : `Start building: ${cta.label}`} →
                </Button>
              </Link>
              <Link href={program === "biotech" ? "/biotech" : "/library"} className="text-sm text-white/80 underline-offset-4 hover:underline">
                or browse all {(program === "biotech" ? BIOTECH_TOPIC_COUNT : 1760).toLocaleString("en-US")} topics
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
          {tiles.map((t) => (
            <div key={t.label} className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-black/40 px-3 py-4 text-center backdrop-blur-sm">
              {"ring" in t ? (
                <MasteryRing value={t.ring} size={48} />
              ) : (
                <p className="text-xl font-semibold">
                  {t.value}
                  {t.of && <span className="text-sm text-white/70">{t.of}</span>}
                </p>
              )}
              <p className="text-xs text-white/90">{t.label}</p>
            </div>
          ))}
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
          <Link href={PROGRAMS[program].browse} className="text-sm text-accent hover:underline">
            {program === "biotech" ? "View all tracks" : "View all concepts"} →
          </Link>
        </div>
        {/* Keyed so switching program drops any area picked in the other one. */}
        <Suspense key={program} fallback={<NivaraColony />}>
          <ColonyPanel />
        </Suspense>
        <p className="mt-3 text-sm text-muted">
          This is your current area — one building per subdomain, and each building rises part by part as you master its
          topics. Hover a building to see its progress, click to build the next part. Use the area dropdown above to switch
          tracks.
        </p>
      </motion.section>

      {/* Practice — these exist for AI & ML only */}
      {program === "ai-ml" && (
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
      )}
    </div>
  );
}
