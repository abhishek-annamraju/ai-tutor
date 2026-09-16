"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ACCENT_CLASSES, type CardAccentKey } from "@/lib/theme";
import type { PredictionQuestion } from "@/lib/concepts";

/**
 * A commit-then-reveal prediction: the learner picks an answer before ever seeing the
 * visualization run, so the interaction that follows either confirms or overturns a real guess
 * instead of just illustrating a fact they were already told.
 */
export function PredictReveal({
  predict,
  accent,
  onPredicted,
}: {
  predict: PredictionQuestion;
  accent: CardAccentKey;
  onPredicted?: () => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const colors = ACCENT_CLASSES[accent];
  const revealed = selected !== null;
  const correct = selected === predict.correctIndex;

  function choose(i: number) {
    if (revealed) return;
    setSelected(i);
    onPredicted?.();
  }

  return (
    <div>
      <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>🔮 Before you see it — take a guess</p>
      <p className="mt-2 text-lg font-medium leading-relaxed text-balance">{predict.question}</p>

      <div className="mt-4 space-y-2">
        {predict.options.map((opt, i) => {
          const isCorrectOpt = i === predict.correctIndex;
          const isChosen = i === selected;
          return (
            <motion.button
              key={opt}
              type="button"
              onClick={() => choose(i)}
              disabled={revealed}
              aria-pressed={isChosen}
              animate={revealed && isCorrectOpt ? { scale: [1, 1.03, 1] } : { scale: 1 }}
              transition={{ duration: 0.35 }}
              className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default ${
                revealed && isCorrectOpt
                  ? "border-success bg-success/10"
                  : revealed && isChosen
                    ? "border-danger bg-danger/10"
                    : "border-border bg-surface hover:border-accent/50"
              }`}
            >
              {opt}
            </motion.button>
          );
        })}
      </div>

      {revealed && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
          <p className={`text-sm font-semibold ${correct ? "text-success" : "text-foreground"}`}>
            {correct ? "🎯 Called it! Your prediction was right." : "😅 Plot twist — here's what actually happens."}
          </p>
          <p className="mt-1 text-sm text-muted">{predict.reveal}</p>
        </motion.div>
      )}
    </div>
  );
}
