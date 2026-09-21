"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Niv, NivCoach } from "@/components/ui/Niv";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useMasteryStore } from "@/lib/mastery";
import { useCreditsStore } from "@/lib/credits";
import { useCelebration } from "@/lib/celebration";
import { getClusterConcepts, type ClusterId } from "@/lib/concepts";
import type { Checkpoint } from "@/lib/checkpoints";

export function CheckpointView({ checkpoint }: { checkpoint: Checkpoint }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const bump = useMasteryStore((s) => s.bump);
  const award = useCreditsStore((s) => s.award);
  const celebrate = useCelebration((s) => s.trigger);

  const question = checkpoint.questions[index];
  const isLast = index === checkpoint.questions.length - 1;

  function choose(optionIdx: number) {
    if (selected !== null) return;
    setSelected(optionIdx);
    if (optionIdx === question.correctIndex) setScore((s) => s + 1);
  }

  function next() {
    if (isLast) {
      const pct = Math.round((score / checkpoint.questions.length) * 100);
      const concepts = getClusterConcepts(checkpoint.id as ClusterId);
      concepts.forEach((c) => bump(c.slug, { checkpoint: pct }));
      if (pct >= 70) award("checkpoint", `checkpoint:${checkpoint.id}`, `Passed ${checkpoint.title}`);
      celebrate(
        pct >= 70 ? `Checkpoint cleared — ${pct}%! On to the next cluster.` : `Checkpoint done — ${pct}%. Review and retry anytime.`,
        "cluster"
      );
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  }

  if (done) {
    const pct = Math.round((score / checkpoint.questions.length) * 100);
    const headline = pct >= 90 ? "🏆 Flawless run!" : pct >= 70 ? "🎉 Checkpoint cleared!" : "💪 Good attempt";
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <NivCoach
          emotion={pct >= 70 ? "cheer" : "determined"}
          text={pct >= 90 ? "Flawless — you cleared it! 🎉" : pct >= 70 ? "You cleared it! On to the next." : "Good run — review and come back stronger."}
          size={150}
          className="mb-6 justify-center"
        />
        <p className="text-lg font-semibold">{headline}</p>
        <p className="mt-2 text-5xl font-semibold">{pct}%</p>
        <p className="mt-2 text-muted">
          {score} / {checkpoint.questions.length} correct
        </p>
        <ProgressBar value={pct} className="mx-auto mt-6 max-w-xs" />
        <Link href="/learn" className="mt-8 inline-block">
          <Button>Back to Learn</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
      <p className="text-sm text-muted">
        {checkpoint.title} · Question {index + 1} of {checkpoint.questions.length}
      </p>
      <ProgressBar value={((index + 1) / checkpoint.questions.length) * 100} className="mt-2" />

      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          className="mt-6"
        >
          <Card>
            <Pill tone="accent" className="mb-3">
              {question.type}
            </Pill>
            <p className="text-lg font-medium text-balance">{question.prompt}</p>

            <div className="mt-5 space-y-2">
              {question.options.map((opt, i) => {
                const isCorrect = i === question.correctIndex;
                const isChosen = i === selected;
                const revealed = selected !== null;
                return (
                  <button
                    key={opt}
                    onClick={() => choose(i)}
                    disabled={revealed}
                    className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                      revealed && isCorrect
                        ? "border-success bg-success/10"
                        : revealed && isChosen
                          ? "border-danger bg-danger/10"
                          : "border-border bg-background hover:border-accent/50"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex items-start gap-3">
                <Niv emotion={selected === question.correctIndex ? "correct" : "encourage"} size={60} />
                <div>
                  <p className={`text-sm font-semibold ${selected === question.correctIndex ? "text-success" : "text-foreground"}`}>
                    {selected === question.correctIndex ? "✅ Yes! Exactly right." : "❌ Not quite."}
                  </p>
                  <p className="mt-1 text-sm text-muted">{question.explanation}</p>
                </div>
              </motion.div>
            )}
          </Card>

          {selected !== null && (
            <Button className="mt-4" onClick={next}>
              {isLast ? "See results" : "Next question"}
            </Button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
