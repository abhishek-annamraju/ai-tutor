"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ChatPanel } from "@/components/ui/ChatPanel";
import { ConceptExperience } from "@/components/learn/ConceptExperience";
import { UseItMission } from "@/components/learn/UseItMission";
import { UseItCode } from "@/components/learn/UseItCode";
import { VisualizationFor } from "@/components/visualizations";
import { MASTERY_THRESHOLD, masteryBuckets, useMasteryStore } from "@/lib/mastery";
import { CREDIT_AMOUNTS, useCreditsStore } from "@/lib/credits";
import { useTour } from "@/lib/tour";
import { hasAnalogy } from "@/lib/analogy/analogies";
import { WorldPicker } from "@/components/analogy/WorldPicker";
import { AnalogyCard } from "@/components/analogy/AnalogyCard";
import { useHasMounted } from "@/lib/useHasMounted";
import { useCelebration } from "@/lib/celebration";
import { ACCENT_CLASSES, DIFFICULTY_META } from "@/lib/theme";
import { CLUSTERS, CONCEPT_ORDER, getClusterConcepts, getConcept, type ConceptMeta } from "@/lib/concepts";
import type { CurriculumRow } from "@/lib/curriculum";

export function TopicView({ concept, csvRow }: { concept: ConceptMeta; csvRow?: CurriculumRow }) {
  const router = useRouter();
  const visit = useMasteryStore((s) => s.visit);
  const bump = useMasteryStore((s) => s.bump);
  const mastery = useMasteryStore((s) => s.concepts[concept.slug]);
  const award = useCreditsStore((s) => s.award);
  const mounted = useHasMounted();
  const celebrate = useCelebration((s) => s.trigger);

  // Three plain buckets so progress reads honestly instead of one blended, "stuck" number.
  const buckets = masteryBuckets(mounted ? mastery : undefined);

  // Progressive disclosure. The "Use it" section only appears after the learner finishes Understand
  // ("Keep going"), and the Challenge/Interview steps only after the Use-it mission is done. Returning
  // learners resume where they were: any recorded understanding reveals Use-it, any recorded application
  // reveals the finish steps — so the page never restarts from scratch.
  const [reachedUse, setReachedUse] = useState(false);
  const startedFromMastery = mounted && (mastery?.understanding ?? 0) >= 40;
  // Also reveal during the guided tour so its "Use it" step has something to spotlight.
  const tourActive = useTour((s) => s.active);
  const showUse = reachedUse || startedFromMastery || tourActive;

  function reachUse() {
    setReachedUse(true);
    // Record that the lesson was worked through so the reveal (and Learn progress) persists on return.
    bump(concept.slug, { understanding: 55, visualIntuition: 40 });
  }

  function markUnderstood() {
    bump(concept.slug, { understanding: 70, visualIntuition: 60, application: 45 });
    // Finishing a topic earns Discovery Credits (once per topic); the credit toast confirms it.
    award("lesson", `lesson:${concept.slug}`, `Understood ${concept.shortLabel}`);
    celebrate(`${concept.emoji} ${concept.shortLabel} — officially yours now.`, "concept");
    // Send the learner back to their colony to see what they just built, with a pointer to what's next.
    router.push(`/?built=${concept.slug}`);
  }

  function handleMissionComplete(correct: boolean) {
    bump(concept.slug, { application: correct ? 90 : 65 });
    celebrate(
      correct
        ? `${concept.emoji} Nailed the diagnosis — ${concept.shortLabel} mission complete!`
        : `${concept.emoji} Mission complete for ${concept.shortLabel} — now you know the real answer.`,
      "concept"
    );
  }

  useEffect(() => {
    visit(concept.slug);
  }, [concept.slug, visit]);

  const clusterConcepts = getClusterConcepts(concept.cluster);
  const clusterMeta = CLUSTERS.find((c) => c.id === concept.cluster)!;
  const clusterLabel = clusterMeta.label;
  const colors = ACCENT_CLASSES[clusterMeta.accent];
  const isLastInCluster = clusterConcepts.at(-1)?.slug === concept.slug;
  const positionInCluster = clusterConcepts.findIndex((c) => c.slug === concept.slug) + 1;

  const orderIdx = CONCEPT_ORDER.indexOf(concept.slug);
  const prev = orderIdx > 0 ? getConcept(CONCEPT_ORDER[orderIdx - 1]) : undefined;
  const next = orderIdx < CONCEPT_ORDER.length - 1 ? getConcept(CONCEPT_ORDER[orderIdx + 1]) : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Link href="/learn" className="hover:text-foreground">
          Learn
        </Link>
        <span>/</span>
        <span>{clusterLabel}</span>
      </div>

      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        <span aria-hidden="true">{concept.emoji}</span> {concept.title}
      </h1>

      {/* Stays pinned below the nav while the page scrolls, so the topic's size/difficulty and
          mastery stay legible even once the hero title has scrolled out of view. */}
      <div className="sticky top-14 z-30 mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background py-3 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          <Pill>
            <span aria-hidden="true">⏱️</span> {concept.readMinutes} min read
          </Pill>
          <Pill tone={DIFFICULTY_META[concept.difficulty].tone}>
            <span aria-hidden="true">{DIFFICULTY_META[concept.difficulty].emoji}</span>{" "}
            <span className="text-muted">Difficulty ·</span>&nbsp;{DIFFICULTY_META[concept.difficulty].label}
          </Pill>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <Bucket label="Learn" value={buckets.learn} tone="accent" />
          <Bucket label="Challenge" value={buckets.challenge} tone="warning" />
          <Bucket label="Interview-Prep" value={buckets.interview} tone="accent-2" />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-10">
          {/* "Explain it my way" — analogy mode (Mathematics-for-ML track only). */}
          {hasAnalogy(concept.slug) && (
            <div className="space-y-4">
              <WorldPicker />
              <AnalogyCard topicId={concept.slug} />
            </div>
          )}

          {/* Understand (why it matters -> idea -> visualization -> deeper, one step at a time) */}
          <motion.section
            id="understand"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="scroll-mt-24"
          >
            <ConceptExperience
              concept={concept}
              accent={clusterMeta.accent}
              visualization={<VisualizationFor slug={concept.slug} />}
              onReachUse={reachUse}
            />
          </motion.section>

          {/* Apply — revealed only once the learner presses "Keep going" at the end of Understand. */}
          {showUse ? (
            <motion.section id="use" className="scroll-mt-24" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className="mb-1 text-lg font-semibold">🕵️ Use it</h2>
              <p className="mb-4 text-sm text-muted">
                Three quick scenarios, then a real diagnosis to run — using the same tool you just played with.
              </p>
              <UseItMission
                applyScenarios={concept.applyScenarios}
                missionChallenge={concept.missionChallenge}
                accent={clusterMeta.accent}
                visualization={<VisualizationFor slug={concept.slug} />}
                onComplete={handleMissionComplete}
              />
              <UseItCode concept={concept} accent={clusterMeta.accent} />
            </motion.section>
          ) : (
            <p className="text-sm text-muted">
              Work through the steps above — when you reach “Keep going”, your <strong>Use it</strong> mission unlocks here.
            </p>
          )}

          {csvRow && (
            <p className="text-xs text-muted">
              Sourced from the curriculum: {csvRow.track} → {csvRow.subdomain} → {csvRow.topic} (
              <Link href="/library" className="underline hover:text-foreground">
                browse the full library
              </Link>
              )
            </p>
          )}

          {/* Lesson-to-lesson navigation only — "Mark as understood" lives in the sidebar now. */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
            {prev ? (
              <Link href={`/learn/${prev.slug}`}>
                <Button variant="ghost">← {prev.shortLabel}</Button>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={`/learn/${next.slug}`}>
                <Button variant="ghost">{next.shortLabel} →</Button>
              </Link>
            ) : (
              <Link href={`/checkpoint/${concept.cluster}`}>
                <Button variant="secondary">Final challenge →</Button>
              </Link>
            )}
          </div>

          {isLastInCluster && (
            <Card accent={clusterMeta.accent} className="text-center">
              <p className="text-sm">
                You&apos;ve reached the end of <strong>{clusterLabel}</strong>.
              </p>
              <Link href={`/checkpoint/${concept.cluster}`} className="mt-2 inline-block">
                <Button>Take the challenge →</Button>
              </Link>
            </Card>
          )}
        </div>

        {/* Sidebar (falls to the bottom of the flow on mobile, sticks to the right on desktop) */}
        <aside className="mt-4 lg:mt-0">
          <div className="space-y-4 lg:sticky lg:top-[72px]">
            {/* Finish mastering — always here on the right. "Mark as understood" is always available;
                the two off-page steps (Challenge / Interview-Prep) unlock once the Use-it mission is done. */}
            <Card accent={clusterMeta.accent}>
              <h2 className="text-sm font-semibold">Finish mastering {concept.shortLabel}</h2>
              <p className="mt-1 text-xs text-muted">Lesson progress: Learn {buckets.learn}%.</p>
              <Button onClick={markUnderstood} className="mt-3 w-full">
                Mark as understood
              </Button>
              <p className="mt-2 text-center text-[11px] text-muted">
                Earns <span className="font-semibold text-accent">◈ {CREDIT_AMOUNTS.lesson}</span> Discovery Credits
              </p>
              <div className="mt-3 space-y-2">
                <NextStep
                  href={`/checkpoint/${concept.cluster}`}
                  emoji="🎯"
                  label="Challenge"
                  sub={`${clusterLabel} assessment`}
                  value={buckets.challenge}
                  done={buckets.challenge >= MASTERY_THRESHOLD}
                  tone="warning"
                />
                <NextStep
                  href={`/interview/${concept.slug}`}
                  emoji="🎤"
                  label="Interview-Prep"
                  sub="Explain it under pressure"
                  value={buckets.interview}
                  done={buckets.interview >= MASTERY_THRESHOLD}
                  tone="accent-2"
                />
              </div>
            </Card>

            <section id="ask" className="scroll-mt-24">
              <h2 className="mb-3 text-sm font-semibold">🙋 Stuck? Ask Niv</h2>
              <Card>
                <ChatPanel conceptSlug={concept.slug} suggestedQuestion={concept.interactPrompt} />
              </Card>
            </section>

            <Card accent={clusterMeta.accent}>
              <div className="flex items-center gap-2.5">
                <span className={`grid size-8 place-items-center rounded-lg text-sm text-white ${colors.solid}`}>
                  {clusterMeta.icon}
                </span>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">{clusterLabel}</p>
              </div>
              <p className="mt-2 text-sm">
                Concept {positionInCluster} of {clusterConcepts.length}
              </p>
              {concept.prereqs.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-muted">Builds on</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {concept.prereqs.map((p) => {
                      const pc = getConcept(p);
                      return (
                        pc && (
                          <Link key={p} href={`/learn/${p}`}>
                            <Pill className="hover:bg-accent-soft hover:text-accent">{pc.shortLabel}</Pill>
                          </Link>
                        )
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          </div>
        </aside>
      </div>
    </div>
  );
}

/** One of the three mastery buckets: a label, its %, and a thin token-tinted bar. */
function Bucket({ label, value, tone }: { label: string; value: number; tone: "accent" | "warning" | "accent-2" }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted">
        <span>{label}</span>
        <span className="font-semibold text-foreground">{value}%</span>
      </div>
      <div className="h-1.5 w-14 overflow-hidden rounded-full bg-surface-2 sm:w-16">
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${value}%`, background: `var(--${tone})` }} />
      </div>
    </div>
  );
}

/** A remaining-step card (Challenge / Interview) linking off-page, showing its bucket % and done state. */
function NextStep({
  href,
  emoji,
  label,
  sub,
  value,
  done,
  tone,
}: {
  href: string;
  emoji: string;
  label: string;
  sub: string;
  value: number;
  done: boolean;
  tone: "warning" | "accent-2";
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-accent/50"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-2 text-lg" aria-hidden="true">
        {done ? "✓" : emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="font-medium">{label}</p>
          <span className="text-xs font-semibold" style={{ color: `var(--${tone})` }}>
            {done ? "done" : value > 0 ? `${value}%` : "start →"}
          </span>
        </div>
        <p className="truncate text-xs text-muted">{sub}</p>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full" style={{ width: `${value}%`, background: `var(--${tone})` }} />
        </div>
      </div>
    </Link>
  );
}
