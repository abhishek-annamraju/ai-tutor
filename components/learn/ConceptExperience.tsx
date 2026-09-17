"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { VisualizationFor } from "@/components/visualizations";
import { useCelebration } from "@/lib/celebration";
import { ACCENT_CLASSES, type CardAccentKey } from "@/lib/theme";
import type { ConceptMeta } from "@/lib/concepts";

type Phase = "hook" | "discover" | "aha";
const PHASES: Phase[] = ["hook", "discover", "aha"];

/**
 * Replaces the old card-based "Why it matters / Predict / See it in action / The idea / Going
 * deeper" stepper. Instead of flipping through slide-like cards, the learner moves through three
 * open, full-bleed beats: a concrete curiosity hook, a predict-then-interact-then-reveal moment
 * built around the real visualization, and the aha/explain moment that names what they just found.
 * Nothing here is boxed in a Card — the visualization and the type ARE the page.
 */
export function ConceptExperience({ concept, accent }: { concept: ConceptMeta; accent: CardAccentKey }) {
  const [phase, setPhase] = useState<Phase>("hook");
  const [selected, setSelected] = useState<number | null>(null);
  const [skipped, setSkipped] = useState(false);
  const [deeper, setDeeper] = useState(false);
  const celebrate = useCelebration((s) => s.trigger);
  const colors = ACCENT_CLASSES[accent];
  const [oneSentence, intuition, , technical, whereShowsUp] = concept.learnLayers;
  const revealed = selected !== null || skipped;
  const correct = selected === concept.predict.correctIndex;

  function choose(i: number) {
    if (revealed) return;
    setSelected(i);
  }

  function goAha() {
    setPhase("aha");
    celebrate(`${concept.emoji} Aha — that's ${concept.shortLabel.toLowerCase()}.`, "concept");
  }

  function scrollToAsk() {
    document.getElementById("ask")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div>
      <div className="mb-6 flex gap-1.5" aria-hidden="true">
        {PHASES.map((p, i) => (
          <div
            key={p}
            className={`h-1 flex-1 rounded-full transition-colors ${
              PHASES.indexOf(phase) >= i ? colors.solid : "bg-surface-2"
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {phase === "hook" && (
          <motion.div
            key="hook"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className={`rounded-2xl px-6 py-14 text-center text-white sm:px-12 sm:py-20 ${colors.solid}`}
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 180, damping: 14 }}
              className="text-6xl"
              aria-hidden="true"
            >
              {concept.emoji}
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mx-auto mt-6 max-w-xl text-2xl font-semibold leading-tight text-balance sm:text-3xl"
            >
              {concept.context.hook}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mx-auto mt-4 max-w-lg text-base text-white/85 text-balance"
            >
              {concept.context.question}
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="mt-8">
              <Button variant="light" onClick={() => setPhase("discover")}>
                Let&apos;s find out →
              </Button>
            </motion.div>
          </motion.div>
        )}

        {phase === "discover" && (
          <motion.div
            key="discover"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>🔮 Before you see it</p>
            <h3 className="mt-2 text-2xl font-semibold leading-snug text-balance sm:text-3xl">
              {concept.predict.question}
            </h3>

            <div className="mt-5 flex flex-col gap-2">
              {concept.predict.options.map((opt, i) => {
                const isCorrectOpt = i === concept.predict.correctIndex;
                const isChosen = i === selected;
                return (
                  <motion.button
                    key={opt}
                    type="button"
                    onClick={() => choose(i)}
                    disabled={revealed}
                    aria-pressed={isChosen}
                    animate={revealed && isCorrectOpt ? { scale: [1, 1.02, 1] } : { scale: 1 }}
                    transition={{ duration: 0.35 }}
                    className={`w-full rounded-xl border-2 px-5 py-3.5 text-left text-base transition-colors disabled:cursor-default ${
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

            {!revealed && (
              <button
                onClick={() => setSkipped(true)}
                className="mt-3 text-xs text-muted underline-offset-2 hover:text-foreground hover:underline"
              >
                Skip the guess, just show me →
              </button>
            )}

            {revealed && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
                <p className="text-sm font-semibold">
                  {selected === null
                    ? "Here's what actually happens:"
                    : correct
                      ? "🎯 Called it! Your prediction was right."
                      : "😅 Plot twist — here's what actually happens."}
                </p>
                <p className="mt-1 text-base text-muted">{concept.predict.reveal}</p>
              </motion.div>
            )}

            <div className="mt-8">
              <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>
                {revealed ? "👉 Now see it for yourself" : "The visualization"}
              </p>
              <p className="mb-4 mt-1 text-sm text-muted">{concept.visualizeIntro}</p>
              <VisualizationFor slug={concept.slug} />
            </div>

            {revealed && (
              <div className="mt-6 flex justify-end">
                <Button onClick={goAha}>I see it — what&apos;s this called? →</Button>
              </div>
            )}
          </motion.div>
        )}

        {phase === "aha" && (
          <motion.div
            key="aha"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>✨ The idea</p>
            <h3 className="mt-2 text-2xl font-semibold leading-snug text-balance sm:text-3xl">{oneSentence.body}</h3>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{intuition.body}</p>

            {technical && (
              <div className="mt-6">
                <button
                  onClick={() => setDeeper((d) => !d)}
                  className={`text-sm font-medium ${colors.text} hover:underline`}
                >
                  {deeper ? "Hide the technical detail ↑" : "For the curious: go deeper →"}
                </button>
                <AnimatePresence>
                  {deeper && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{technical.body}</p>
                      {whereShowsUp && (
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{whereShowsUp.body}</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between">
              <Button variant="ghost" onClick={() => setPhase("discover")}>
                ← Back
              </Button>
              <Button onClick={scrollToAsk}>Keep going ↓</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
