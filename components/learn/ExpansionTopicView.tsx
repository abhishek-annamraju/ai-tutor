"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ChatPanel } from "@/components/ui/ChatPanel";
import DistanceSimilarity from "@/components/visualizations/DistanceSimilarity";
import { masteryBuckets, useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { useCelebration } from "@/lib/celebration";
import { findSubTopic } from "@/lib/topics";
import type { TopicLesson } from "@/lib/topicLessons";

/**
 * Lesson page for an activated expansion topic: real interactive visualization + authored reading +
 * the Veda tutor + "mark as learned" (which lights this topic's part in its subdomain structure).
 */
export function ExpansionTopicView({ lesson }: { lesson: TopicLesson }) {
  const mounted = useHasMounted();
  const bump = useMasteryStore((s) => s.bump);
  const mastery = useMasteryStore((s) => s.concepts[lesson.slug]);
  const celebrate = useCelebration((s) => s.trigger);
  const learn = masteryBuckets(mounted ? mastery : undefined).learn;
  const done = learn >= 100;

  const found = findSubTopic(lesson.slug);
  const siblings = found ? found.subdomain.topics.filter((t) => t.hasLesson) : [];
  const idx = siblings.findIndex((t) => t.slug === lesson.slug);
  const prev = idx > 0 ? siblings[idx - 1] : undefined;
  const next = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : undefined;

  function markLearned() {
    bump(lesson.slug, { understanding: 100, visualIntuition: 100, application: 100 });
    celebrate(`${lesson.emoji} ${lesson.title} — part raised on the ${lesson.subdomainName} structure.`, "concept");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Link href="/world" className="hover:text-foreground">World</Link>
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
        <div className="min-w-0 space-y-8">
          <Card accent="accent">
            <p className="text-lg font-medium text-balance">{lesson.oneLiner}</p>
          </Card>

          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <h2 className="mb-1 text-lg font-semibold">🔬 See it work</h2>
            <p className="mb-3 text-sm text-muted">Drag the points and watch every measure recompute — real math, no faked numbers.</p>
            <DistanceSimilarity metric={lesson.viz === "distance" ? lesson.vizMetric : "all"} />
          </motion.section>

          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">Intuition</h3>
              <p className="mt-1 text-base leading-relaxed text-balance">{lesson.intuition}</p>
            </div>
            {lesson.formula && (
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">Formula</h3>
                <pre className="mt-1 overflow-x-auto rounded-lg border border-border bg-surface-2 px-4 py-3 text-sm text-foreground">{lesson.formula}</pre>
              </div>
            )}
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">Make it concrete</h3>
              <p className="mt-1 text-base leading-relaxed text-balance">{lesson.example}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">Where it shows up</h3>
              <p className="mt-1 text-base leading-relaxed text-balance">{lesson.whereUsed}</p>
            </div>
          </section>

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
              <h2 className="mb-3 text-sm font-semibold">🙋 Stuck? Ask Veda</h2>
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
                  Each topic you master raises one part of this subdomain&apos;s structure on the{" "}
                  <Link href="/world" className="text-accent hover:underline">World map</Link>.
                </p>
              </Card>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
