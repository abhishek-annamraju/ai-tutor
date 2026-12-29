"use client";

import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { CorrectBurst } from "@/components/ui/CorrectBurst";
import { NivCoach, type NivEmotion } from "@/components/ui/Niv";
import { useCelebration } from "@/lib/celebration";
import { ACCENT_CLASSES, type CardAccentKey } from "@/lib/theme";
import type { ConceptMeta } from "@/lib/concepts";

/** The subset of a concept the 5-beat experience needs — flagship concepts and expansion topics both satisfy it. */
export type ExperienceContent = Pick<
  ConceptMeta,
  "emoji" | "shortLabel" | "context" | "predict" | "learnLayers" | "visualizeIntro"
>;

type Phase = "hook" | "predict" | "interact" | "aha" | "math";
const PHASES: Phase[] = ["hook", "predict", "interact", "aha", "math"];

/**
 * Replaces the old card-based "Why it matters / Predict / See it in action / The idea / Going
 * deeper" stepper. Five open, full-bleed beats, no card chrome: a concrete curiosity hook, a
 * predict-and-reveal moment, a dedicated hands-on moment with the real visualization, the plain-
 * language aha/idea, and the underlying math explained simply. Each is its own part of the main
 * flow rather than a hidden accordion or a card you flip through.
 */
export function ConceptExperience({
  concept,
  accent,
  visualization,
  onReachUse,
}: {
  concept: ExperienceContent;
  accent: CardAccentKey;
  visualization: ReactNode;
  /** Fired when the learner presses "Keep going" at the end of Understand — reveals the Use-it step. */
  onReachUse?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("hook");
  const [selected, setSelected] = useState<number | null>(null);
  const [skipped, setSkipped] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const celebrate = useCelebration((s) => s.trigger);
  const colors = ACCENT_CLASSES[accent];
  const [oneSentence, intuition, , technical, whereShowsUp] = concept.learnLayers;
  const revealed = selected !== null || skipped;
  const correct = selected === concept.predict.correctIndex;

  // Niv reacts to the current beat — curious at the hook, thinking while predicting, a thumbs-up or a
  // gentle nudge on the reveal, investigating during hands-on, delighted at the idea, teacherly at the math.
  const nivEmotion: NivEmotion =
    phase === "hook" ? "curious"
      : phase === "predict" ? (revealed ? (selected === null ? "idea" : correct ? "correct" : "encourage") : "thinking")
        : phase === "interact" ? "investigate"
          : phase === "aha" ? "idea"
            : "teaching";
  const nivText =
    phase === "hook" ? "Curious? Let's find out together."
      : phase === "predict"
        ? (revealed
            ? (selected === null ? "Here's what actually happens." : correct ? "Nailed it! 🎯" : "Not quite — that's how we learn. Try again!")
            : "Take your best guess — no wrong tries here.")
        : phase === "interact" ? "Go on, play with it — watch what changes."
          : phase === "aha" ? "That's the idea — see how it clicks?"
            : "Here's the math, plain and simple.";

  function choose(i: number) {
    if (revealed) return;
    setSelected(i);
    if (i === concept.predict.correctIndex) setBurstKey((k) => k + 1);
  }

  function go(next: Phase) {
    setPhase(next);
    if (next === "aha") {
      celebrate(`${concept.emoji} Aha — that's ${concept.shortLabel.toLowerCase()}.`, "concept");
    }
  }

  function scrollToUse() {
    // Let the parent reveal the Use-it section first (progressive disclosure), then scroll to it.
    if (onReachUse) {
      onReachUse();
      setTimeout(() => document.getElementById("use")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    } else {
      document.getElementById("use")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div data-tour="lesson" className="scroll-mt-32">
      <NivCoach emotion={nivEmotion} text={nivText} size={92} className="mb-5" />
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
              <Button variant="light" onClick={() => go("predict")}>
                Let&apos;s find out →
              </Button>
            </motion.div>
          </motion.div>
        )}

        {phase === "predict" && (
          <motion.div
            key="predict"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>🔮 Before you see it</p>
            <h3 className="mt-2 text-2xl font-semibold leading-snug text-balance sm:text-3xl">
              {concept.predict.question}
            </h3>

            <div className="relative mt-5 flex flex-col gap-2">
              <CorrectBurst burstKey={burstKey} />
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
                      ? "🎯 Nailed it — you and this concept are basically friends now."
                      : "😅 Plot twist — even calculators had to learn this one the hard way."}
                </p>
                <p className="mt-1 text-base text-muted">{concept.predict.reveal}</p>
              </motion.div>
            )}

            <div className="mt-8 flex items-center justify-between">
              <Button variant="ghost" onClick={() => go("hook")}>
                ← Back
              </Button>
              {revealed && <Button onClick={() => go("interact")}>Now try it yourself →</Button>}
            </div>
          </motion.div>
        )}

        {phase === "interact" && (
          <motion.div
            key="interact"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>👉 Now see it for yourself</p>
            <p className="mb-4 mt-1 text-sm text-muted">{concept.visualizeIntro}</p>
            {visualization}

            <div className="mt-8 flex items-center justify-between">
              <Button variant="ghost" onClick={() => go("predict")}>
                ← Back
              </Button>
              <Button onClick={() => go("aha")}>I see it — what&apos;s this called? →</Button>
            </div>
          </motion.div>
        )}

        {phase === "aha" && (
          <motion.div
            key="aha"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>✨ The idea</p>
            <h3 className="mt-2 text-2xl font-semibold leading-snug text-balance sm:text-3xl">{oneSentence.body}</h3>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{intuition.body}</p>

            <div className="mt-8 flex items-center justify-between">
              <Button variant="ghost" onClick={() => go("interact")}>
                ← Back
              </Button>
              <Button onClick={() => go("math")}>See the math →</Button>
            </div>
          </motion.div>
        )}

        {phase === "math" && technical && (
          <motion.div
            key="math"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>🧮 The math, plain and simple</p>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-balance">{technical.body}</p>
            {whereShowsUp && (
              <>
                <p className={`mt-6 text-xs font-semibold uppercase tracking-wide ${colors.text}`}>Where this shows up</p>
                <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted">{whereShowsUp.body}</p>
              </>
            )}

            <div className="mt-8 flex items-center justify-between">
              <Button variant="ghost" onClick={() => go("aha")}>
                ← Back
              </Button>
              <Button onClick={scrollToUse}>Keep going ↓</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
