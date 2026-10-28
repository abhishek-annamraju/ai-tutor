"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { getAnalogy, type AnalogyQuizQuestion } from "@/lib/analogy/analogies";
import { useAnalogyStore } from "@/lib/analogy/store";
import { WORLDS } from "@/lib/analogy/worlds";
import { recordAnalogyFeedback } from "@/lib/analogy/feedback";
import { useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";

/**
 * The "Explain it my way" card for a topic, shown when a world is selected. Four parts: the analogy
 * ("In your world"), the precise definition ("What it really is"), the honest limit ("Where this
 * analogy breaks"), and a 2-question quick check that tests the REAL concept. Completing the quick
 * check counts toward topic progress (bumps mastery, exactly like the in-lesson mission does).
 */
export function AnalogyCard({ topicId }: { topicId: string }) {
  const mounted = useHasMounted();
  const world = useAnalogyStore((s) => s.world);

  if (!mounted || world === "off") return null;
  const entry = getAnalogy(topicId, world);
  if (!entry) return null;

  return <AnalogyCardInner key={`${topicId}:${world}`} topicId={topicId} />;
}

function AnalogyCardInner({ topicId }: { topicId: string }) {
  const world = useAnalogyStore((s) => s.world);
  const bump = useMasteryStore((s) => s.bump);
  const entry = getAnalogy(topicId, world === "off" ? "kitchen" : world)!;
  const w = WORLDS[entry.world];

  const [answered, setAnswered] = useState<Record<number, number>>({});
  const bothDone = Object.keys(answered).length >= entry.quiz.length;
  const [credited, setCredited] = useState(false);

  function onAnswer(qIndex: number, optionIndex: number) {
    setAnswered((prev) => {
      if (prev[qIndex] !== undefined) return prev;
      const next = { ...prev, [qIndex]: optionIndex };
      // When all questions are answered, count it toward topic progress (once).
      if (Object.keys(next).length >= entry.quiz.length && !credited) {
        const allCorrect = entry.quiz.every((q, i) => next[i] === q.answer);
        bump(topicId, { application: allCorrect ? 70 : 50 });
        setCredited(true);
      }
      return next;
    });
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card accent="accent-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl" aria-hidden="true">{w.emoji}</span>
            <h2 className="text-base font-semibold">Explained through {w.label}</h2>
          </div>
          {!entry.reviewed && (
            <Pill tone="warning" className="text-[10px]">
              <span aria-hidden="true">🤖</span> AI-generated analogy
            </Pill>
          )}
        </div>

        <Section label="In your world" tone="accent-2">
          {entry.analogy}
        </Section>
        <Section label="What it really is" tone="accent">
          {entry.definition}
        </Section>
        <Section label="Where this analogy breaks" tone="warning">
          {entry.breaks}
        </Section>

        {/* Quick check — tests the real concept, not the analogy */}
        <div className="mt-5 rounded-xl border border-border bg-surface-2 p-4">
          <p className="mb-3 text-sm font-semibold">
            <span aria-hidden="true">✅</span> Quick check
          </p>
          <div className="space-y-4">
            {entry.quiz.map((q, i) => (
              <QuizItem key={i} q={q} chosen={answered[i]} onChoose={(opt) => onAnswer(i, opt)} />
            ))}
          </div>
          {bothDone && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-xs text-muted">
              {entry.quiz.every((q, i) => answered[i] === q.answer)
                ? "Nice — both correct. This counts toward your progress on this topic."
                : "Reviewed — revisit the real definition above, then you've got it."}
            </motion.p>
          )}
        </div>

        <AnalogyFeedbackButton topicId={topicId} world={entry.world} />
      </Card>
    </motion.div>
  );
}

function Section({ label, tone, children }: { label: string; tone: "accent" | "accent-2" | "warning"; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: `var(--${tone})` }}>
        {label}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-foreground">{children}</p>
    </div>
  );
}

function QuizItem({ q, chosen, onChoose }: { q: AnalogyQuizQuestion; chosen: number | undefined; onChoose: (opt: number) => void }) {
  const revealed = chosen !== undefined;
  return (
    <div>
      <p className="text-sm font-medium">{q.q}</p>
      <div className="mt-2 space-y-1.5">
        {q.options.map((opt, i) => {
          const isCorrect = i === q.answer;
          const isChosen = i === chosen;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onChoose(i)}
              disabled={revealed}
              aria-pressed={isChosen}
              className={clsx(
                "w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors disabled:cursor-default",
                revealed && isCorrect
                  ? "border-success bg-success/10"
                  : revealed && isChosen
                    ? "border-danger bg-danger/10"
                    : "border-border bg-surface hover:border-accent/50"
              )}
            >
              {opt}
            </button>
          );
        })}
      </div>
      <AnimatePresence>
        {revealed && (
          <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 text-xs text-muted">
            <span className={chosen === q.answer ? "font-semibold text-success" : "font-semibold text-foreground"}>
              {chosen === q.answer ? "Correct. " : "Not quite. "}
            </span>
            {q.explanation}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function AnalogyFeedbackButton({ topicId, world }: { topicId: string; world: "kitchen" | "driving" | "cricket" }) {
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);

  async function submit() {
    await recordAnalogyFeedback(topicId, world, comment);
    setSent(true);
    setOpen(false);
  }

  if (sent) {
    return <p className="mt-4 text-xs text-success">Thanks — we&apos;ll use that to improve this analogy.</p>;
  }

  return (
    <div className="mt-4">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-xs text-muted underline-offset-2 hover:text-foreground hover:underline"
        >
          🚩 This analogy doesn&apos;t fit
        </button>
      ) : (
        <div className="rounded-xl border border-border bg-surface-2 p-3">
          <label className="text-xs font-medium text-muted" htmlFor={`fb-${topicId}`}>
            What doesn&apos;t fit? (optional)
          </label>
          <textarea
            id={`fb-${topicId}`}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
            className="mt-1 w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-sm outline-none focus:border-accent/60"
            placeholder="e.g. the analogy suggests X, but the concept is really Y"
          />
          <div className="mt-2 flex items-center gap-2">
            <Button onClick={submit} className="px-3 py-1.5 text-xs">Send</Button>
            <button type="button" onClick={() => setOpen(false)} className="text-xs text-muted hover:text-foreground">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
