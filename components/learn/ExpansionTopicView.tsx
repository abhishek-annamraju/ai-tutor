"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ChatPanel } from "@/components/ui/ChatPanel";
import { ConceptExperience, type ExperienceContent } from "@/components/learn/ConceptExperience";
import { UseItMission } from "@/components/learn/UseItMission";
import { TopicViz } from "@/components/visualizations/TopicViz";
import { masteryBuckets, useMasteryStore } from "@/lib/mastery";
import { useCreditsStore } from "@/lib/credits";
import { useHasMounted } from "@/lib/useHasMounted";
import { useCelebration } from "@/lib/celebration";
import { findSubTopic, subdomainsForTrack } from "@/lib/topics";
import { isFullLesson, type TopicLesson } from "@/lib/topicLessons";
import { hasAnalogy } from "@/lib/analogy/analogies";
import { WorldPicker } from "@/components/analogy/WorldPicker";
import { AnalogyCard } from "@/components/analogy/AnalogyCard";

/**
 * Lesson page for an activated expansion topic. When the lesson has been upgraded to full parity it
 * runs the same flow as the flagship concepts (5-beat step-through + graded Use-it mission) over the
 * subdomain's real interactive visualization; otherwise it falls back to a simpler reading view.
 * "Mark as learned" raises this topic's part in its subdomain structure.
 */
export function ExpansionTopicView({ lesson }: { lesson: TopicLesson }) {
  const mounted = useHasMounted();
  const bump = useMasteryStore((s) => s.bump);
  const visit = useMasteryStore((s) => s.visit);
  const mastery = useMasteryStore((s) => s.concepts[lesson.slug]);
  const award = useCreditsStore((s) => s.award);
  const completeSubdomain = useCreditsStore((s) => s.completeSubdomain);
  const completeTrack = useCreditsStore((s) => s.completeTrack);
  const celebrate = useCelebration((s) => s.trigger);
  const learn = masteryBuckets(mounted ? mastery : undefined).learn;
  const done = learn >= 100;
  const full = isFullLesson(lesson);

  const found = findSubTopic(lesson.slug);
  const siblings = found ? found.subdomain.topics.filter((t) => t.hasLesson) : [];
  const idx = siblings.findIndex((t) => t.slug === lesson.slug);
  const prev = idx > 0 ? siblings[idx - 1] : undefined;
  const next = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : undefined;

  // Remember where the learner is, so Home and the colony resume here.
  useEffect(() => visit(lesson.slug), [lesson.slug, visit]);

  const visualization = <TopicViz kind={lesson.viz} focus={lesson.focus} />;

  // After a topic is learned, award the topic's own credits, and sub-domain (+2) / track (+25) completion credits if this was the
  // last remaining topic. Reads the live mastery map and treats the just-learned slug as done. All
  // awards are idempotent in the credits store, so calling this repeatedly is safe.
  function checkCompletionCredits() {
    award("lesson", `lesson:${lesson.slug}`, `Understood ${lesson.title}`);
    if (!found) return;
    const concepts = useMasteryStore.getState().concepts;
    const isDone = (slug: string) => slug === lesson.slug || masteryBuckets(concepts[slug]).learn >= 100;
    const subDone = found.subdomain.topics.filter((t) => t.hasLesson).every((t) => isDone(t.slug));
    if (subDone) {
      completeSubdomain(found.subdomain.slug, found.subdomain.name);
      const trackTopics = subdomainsForTrack(found.subdomain.track).flatMap((s) => s.topics.filter((t) => t.hasLesson));
      if (trackTopics.length > 0 && trackTopics.every((t) => isDone(t.slug))) {
        completeTrack(found.subdomain.track);
      }
    }
  }

  function markLearned() {
    bump(lesson.slug, { understanding: 100, visualIntuition: 100, application: 100 });
    celebrate(`${lesson.emoji} ${lesson.title} — part raised on the ${lesson.subdomainName} structure.`, "concept");
    checkCompletionCredits();
  }
  function handleMissionComplete() {
    bump(lesson.slug, { understanding: 100, visualIntuition: 100, application: 100 });
    celebrate(`${lesson.emoji} Mission complete — ${lesson.title} is yours.`, "concept");
    checkCompletionCredits();
  }

  // Build the 5-beat experience content from the lesson's fields (no duplicate authoring).
  const content: ExperienceContent = {
    emoji: lesson.emoji,
    shortLabel: lesson.title,
    context: lesson.context ?? { hook: lesson.title, question: lesson.oneLiner },
    predict: lesson.predict ?? { question: "", options: [], correctIndex: 0, reveal: "" },
    visualizeIntro: lesson.visualizeIntro ?? "Interact with it — every number is really computed.",
    learnLayers: [
      { label: "One sentence", body: lesson.oneLiner },
      { label: "Intuition", body: lesson.intuition },
      { label: "Visual", body: "See it in the interactive above." },
      { label: "Technical", body: [lesson.formula, lesson.example].filter(Boolean).join("   ·   ") },
      { label: "Where this shows up", body: lesson.whereUsed },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span>/</span>
        <span>{lesson.subdomainName}</span>
      </div>

      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        <span aria-hidden="true">{lesson.emoji}</span> {lesson.title}
      </h1>

      <div className="sticky top-14 z-30 mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background py-3 backdrop-blur">
        <Pill tone="accent">{lesson.subdomainName}</Pill>
        <div className="flex items-center gap-2 text-xs text-muted">
          <span>Learn</span>
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${learn}%` }} />
          </div>
          <span className="font-semibold text-foreground">{learn}%</span>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-10">
          {/* "Explain it my way" — analogy mode (Mathematics-for-ML track only). */}
          {hasAnalogy(lesson.slug) && (
            <div className="space-y-4">
              <WorldPicker />
              <AnalogyCard topicId={lesson.slug} />
            </div>
          )}
          {full ? (
            <>
              <motion.section id="understand" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="scroll-mt-24">
                <ConceptExperience concept={content} accent="accent" visualization={visualization} />
              </motion.section>

              <section id="use" className="scroll-mt-24">
                <h2 className="mb-1 text-lg font-semibold">🕵️ Use it</h2>
                <p className="mb-4 text-sm text-muted">Three quick scenarios, then a real diagnosis to run — using the same tool you just played with.</p>
                <UseItMission
                  applyScenarios={lesson.applyScenarios!}
                  missionChallenge={lesson.missionChallenge!}
                  accent="accent"
                  visualization={visualization}
                  onComplete={handleMissionComplete}
                />
              </section>
            </>
          ) : (
            <>
              <Card accent="accent">
                <p className="text-lg font-medium text-balance">{lesson.oneLiner}</p>
              </Card>
              <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="mb-1 text-lg font-semibold">🔬 See it work</h2>
                <p className="mb-3 text-sm text-muted">Interact with it — every number is really computed, not faked.</p>
                {visualization}
              </motion.section>
              <section className="space-y-4">
                <Section label="Intuition" body={lesson.intuition} />
                {lesson.formula && (
                  <div>
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">Formula</h3>
                    <pre className="mt-1 overflow-x-auto rounded-lg border border-border bg-surface-2 px-4 py-3 text-sm text-foreground">{lesson.formula}</pre>
                  </div>
                )}
                <Section label="Make it concrete" body={lesson.example} />
                <Section label="Where it shows up" body={lesson.whereUsed} />
              </section>
            </>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
            <div className="flex gap-2">
              {prev && (
                <Link href={`/learn/${prev.slug}`}>
                  <Button variant="ghost">← {prev.title}</Button>
                </Link>
              )}
            </div>
            <Button onClick={markLearned} variant={done ? "secondary" : "primary"}>
              {done ? "✓ Learned" : "Mark as learned"}
            </Button>
            <div className="flex gap-2">
              {next && (
                <Link href={`/learn/${next.slug}`}>
                  <Button variant="ghost">{next.title} →</Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        <aside className="mt-4 lg:mt-0">
          <div className="space-y-4 lg:sticky lg:top-[72px]">
            <section>
              <h2 className="mb-3 text-sm font-semibold">🙋 Stuck? Ask Niv</h2>
              <Card>
                <ChatPanel conceptSlug={lesson.slug} suggestedQuestion={lesson.interactPrompt} />
              </Card>
            </section>
            {found && (
              <Card accent="accent">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">{found.subdomain.name}</p>
                <p className="mt-2 text-sm">
                  {siblings.findIndex((t) => t.slug === lesson.slug) + 1} of {found.subdomain.topics.length} topics
                </p>
                <p className="mt-2 text-xs text-muted">
                  Each topic you master raises one part of this subdomain&apos;s structure in{" "}
                  <Link href="/" className="text-accent hover:underline">your colony</Link>.
                </p>
              </Card>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Section({ label, body }: { label: string; body: string }) {
  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">{label}</h3>
      <p className="mt-1 text-base leading-relaxed text-balance">{body}</p>
    </div>
  );
}
