"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ChatPanel } from "@/components/ui/ChatPanel";
import { NivCoach } from "@/components/ui/Niv";
import { LessonText } from "@/components/notes/LessonText";
import { Question } from "@/components/notes/Question";
import { masteryBuckets, useMasteryStore } from "@/lib/mastery";
import { CREDIT_AMOUNTS, useCreditsStore } from "@/lib/credits";
import { useCelebration } from "@/lib/celebration";
import { useHasMounted } from "@/lib/useHasMounted";
import { ANALOGY_LABEL, type Section } from "@/lib/notes/parse";
import { PROGRAMS, isLearned } from "@/lib/programs";
import { subdomainsForTrack } from "@/lib/topics";
import type { NotesLesson } from "@/lib/notes/lesson";

const loading = () => <div className="h-72 rounded-2xl border border-border bg-surface" />;
const Lab = dynamic(() => import("@/components/biotech/Labs"), { loading });
const Viz = dynamic(() => import("@/components/visualizations/TopicViz").then((m) => m.TopicViz), { loading });

/**
 * A lesson written as notes: guess first, then uncover the topic one step at a time, play with the lab or
 * visualization where the topic has one, and finish with two recall questions. Text comes from
 * data/biotech-curriculum.csv and data/ai-lessons/.
 */
export function NotesLessonView({ lesson }: { lesson: NotesLesson }) {
  const router = useRouter();
  const mounted = useHasMounted();
  const reduce = useReducedMotion();
  const mastery = useMasteryStore((s) => s.concepts[lesson.slug]);
  const bump = useMasteryStore((s) => s.bump);
  const visit = useMasteryStore((s) => s.visit);
  const award = useCreditsStore((s) => s.award);
  const completeSubdomain = useCreditsStore((s) => s.completeSubdomain);
  const completeTrack = useCreditsStore((s) => s.completeTrack);
  const celebrate = useCelebration((s) => s.trigger);

  const { idea, sections, remember, notes } = lesson.content;
  const program = PROGRAMS[lesson.program];
  const learn = masteryBuckets(mounted ? mastery : undefined).learn;
  const done = learn >= 100;
  const finishedReading = mounted && (mastery?.understanding ?? 0) >= 40;

  const [guess, setGuess] = useState<number>();
  const [skipped, setSkipped] = useState(false);
  const [shown, setShown] = useState(0); // how many sections after the Idea are open
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const latest = useRef<HTMLDivElement>(null);

  // Someone coming back to a lesson they've already read gets all of it, not the guess again.
  const started = guess !== undefined || skipped || finishedReading;
  const open = finishedReading ? sections.length : shown;
  const allOpen = started && open >= sections.length;
  const answered = Object.keys(answers).length;
  const checked = answered === lesson.check.length;

  useEffect(() => visit(lesson.slug), [lesson.slug, visit]);

  // Bring each newly opened step into view — only after a click, never on load.
  useEffect(() => {
    if (shown > 0) latest.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }, [shown, reduce]);

  function openTo(n: number) {
    setShown(n);
    if (n >= sections.length) bump(lesson.slug, { understanding: 40 });
  }

  function answer(i: number, option: number) {
    const next = { ...answers, [i]: option };
    setAnswers(next);
    if (Object.keys(next).length < lesson.check.length) return;
    const correct = lesson.check.filter((q, k) => next[k] === q.answer).length;
    bump(lesson.slug, { understanding: 60, application: 50 + 25 * correct });
  }

  function markUnderstood() {
    bump(lesson.slug, { understanding: 100, visualIntuition: 100, application: 100 });
    award("lesson", `lesson:${lesson.slug}`, `Understood ${lesson.title}`);
    const concepts = useMasteryStore.getState().concepts;
    const inTrack = subdomainsForTrack(lesson.track.name);
    const sub = inTrack.find((s) => s.topics.some((t) => t.slug === lesson.slug))!;
    const complete = (topics: { slug: string }[]) => topics.every((t) => isLearned(concepts, t.slug));
    if (complete(sub.topics)) {
      completeSubdomain(sub.slug, sub.name);
      if (complete(inTrack.flatMap((s) => s.topics))) completeTrack(lesson.track.name);
    }
    celebrate(`${program.emoji} ${lesson.title}: a new part of your ${lesson.subdomain} structure is up.`, "concept");
    router.push(`/?built=${lesson.slug}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
        <Link href={program.browse} className="hover:text-foreground">{program.short}</Link>
        <span aria-hidden="true">/</span>
        <Link href={`${program.browse}/${lesson.track.slug}`} className="hover:text-foreground">{lesson.track.name}</Link>
        <span aria-hidden="true">/</span>
        <span>{lesson.subdomain}</span>
      </nav>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{lesson.title}</h1>

      <div className="sticky top-14 z-30 mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background py-3">
        <Pill tone="accent">{lesson.subdomain} · {lesson.position} of {lesson.total}</Pill>
        <div className="flex items-center gap-2 text-xs text-muted">
          <span>Learn</span>
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${learn}%` }} />
          </div>
          <span className="font-semibold text-foreground">{learn}%</span>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div data-tour="lesson" className="min-w-0 scroll-mt-32 space-y-8">
          {(!finishedReading || guess !== undefined) && (
            <section aria-label="Take a guess">
              {!started && <NivCoach emotion="thinking" text="Take your best guess. No wrong tries here." size={76} className="mb-5" />}
              <Question q={lesson.predict} chosen={guess} onChoose={setGuess} />
              {!started && (
                <button type="button" onClick={() => setSkipped(true)} className="text-sm text-muted underline-offset-2 hover:text-foreground hover:underline">
                  Skip the guess, show me the lesson →
                </button>
              )}
            </section>
          )}

          {started && (
            <>
              <Step>
                <h2 className="text-sm font-semibold text-accent">The idea</h2>
                <LessonText blocks={idea.blocks} className="mt-2 text-xl font-medium" />
              </Step>

              {lesson.visual?.type === "lab" && <Lab kind={lesson.visual.kind} />}
              {lesson.visual?.type === "viz" && (
                <section>
                  <h2 className="mb-3 text-sm font-semibold text-accent">Try it yourself</h2>
                  <Viz kind={lesson.visual.kind} focus={lesson.visual.focus} />
                </section>
              )}

              {sections.slice(0, open).map((s, i) => (
                <div key={i} ref={i === shown - 1 ? latest : undefined}>
                  <Step><Beat section={s} /></Step>
                </div>
              ))}

              {!allOpen && (
                <div className="flex flex-wrap items-center gap-4">
                  <Button onClick={() => openTo(open + 1)}>
                    {sections[open].label === ANALOGY_LABEL ? "Give me a picture" : `Next: ${sections[open].label}`} ↓
                  </Button>
                  {sections.length - open > 1 && (
                    <button type="button" onClick={() => openTo(sections.length)} className="text-sm text-muted underline-offset-2 hover:text-foreground hover:underline">
                      Show it all
                    </button>
                  )}
                </div>
              )}

              {allOpen && (
                <>
                  {notes && (
                    <details className="rounded-xl border border-border px-4 py-3">
                      <summary className="cursor-pointer text-sm font-medium">Original study notes</summary>
                      <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-muted">{notes}</pre>
                    </details>
                  )}

                  <section aria-labelledby="check" className="border-t border-border pt-8">
                    <h2 id="check" className="text-lg font-semibold">Now from memory</h2>
                    <div className="mt-5 space-y-8">
                      {lesson.check.slice(0, answered + 1).map((q, i) => (
                        <Question key={i} q={q} chosen={answers[i]} onChoose={(o) => answer(i, o)} />
                      ))}
                    </div>
                    {(checked || done) && (
                      <Step>
                        <div className="mt-8 rounded-2xl bg-accent-soft p-5">
                          <p className="text-sm font-semibold text-accent">Remember</p>
                          <p className="mt-1 text-xl font-semibold text-balance">{remember}</p>
                          {!done && <Button onClick={markUnderstood} className="mt-4">Mark as understood</Button>}
                        </div>
                      </Step>
                    )}
                  </section>
                </>
              )}
            </>
          )}

          <nav aria-label="Lessons" className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
            {lesson.prev ? <Link href={`/learn/${lesson.prev.slug}`} className="max-w-full text-sm text-muted hover:text-foreground">← {lesson.prev.title}</Link> : <span />}
            {lesson.next ? (
              <Link href={`/learn/${lesson.next.slug}`} className="max-w-full text-sm text-muted hover:text-foreground">{lesson.next.title} →</Link>
            ) : (
              <Link href={program.browse} className="text-sm text-muted hover:text-foreground">All tracks →</Link>
            )}
          </nav>
        </div>

        <aside>
          <div className="space-y-4 lg:sticky lg:top-32">
            <Card accent="accent">
              <h2 className="text-sm font-semibold">{done ? "You've learned this one" : "Got it?"}</h2>
              <Button onClick={markUnderstood} variant={done ? "secondary" : "primary"} disabled={done} className="mt-3 w-full">
                {done ? "✓ Understood" : "Mark as understood"}
              </Button>
              <p className="mt-2 text-xs text-muted">
                {done ? <>This part is standing in <Link href="/#your-colony" className="text-accent hover:underline">your colony</Link>.</> : <>Raises a part in your colony and earns ◈ {CREDIT_AMOUNTS.lesson}.</>}
              </p>
            </Card>
            <section aria-label="Ask Niv">
              <Card>
                <ChatPanel conceptSlug={lesson.slug} suggestedQuestion="Can you give me another everyday example of this?" />
              </Card>
            </section>
            {lesson.program === "biotech" && <p className="px-1 text-xs text-muted">For learning only, not medical advice.</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Step({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      {children}
    </motion.div>
  );
}

function Beat({ section }: { section: Section }) {
  if (section.label === ANALOGY_LABEL) {
    return (
      <section className="rounded-2xl bg-surface-2 p-5">
        <h2 className="text-sm font-semibold text-accent-2">Think of it like</h2>
        <LessonText blocks={section.blocks} className="mt-2 text-lg" />
      </section>
    );
  }
  return (
    <section>
      <h2 className="text-lg font-semibold text-balance">{section.label}</h2>
      {section.blocks.length > 0 && <LessonText blocks={section.blocks} className="mt-2" />}
    </section>
  );
}
