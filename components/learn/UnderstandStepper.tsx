"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FlipCard } from "@/components/ui/FlipCard";
import { PredictReveal } from "@/components/learn/PredictReveal";
import { VisualizationFor } from "@/components/visualizations";
import { useCelebration } from "@/lib/celebration";
import { ACCENT_CLASSES, type CardAccentKey } from "@/lib/theme";
import { CLUSTERS, type ConceptMeta } from "@/lib/concepts";

const STEP_LABELS = ["Why it matters", "Predict", "See it in action", "The idea", "Going deeper"];
const LAST_STEP = STEP_LABELS.length - 1;
const PREDICT_STEP = 1;

export function UnderstandStepper({ concept, accent }: { concept: ConceptMeta; accent: CardAccentKey }) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [deepTab, setDeepTab] = useState<"technical" | "where">("technical");
  const [predicted, setPredicted] = useState(false);
  const celebrate = useCelebration((s) => s.trigger);
  const hasCelebratedRef = useRef(false);
  const colors = ACCENT_CLASSES[accent];
  const clusterIcon = CLUSTERS.find((c) => c.accent === accent)?.icon ?? "★";
  const [oneSentence, intuition, , technical, whereShowsUp] = concept.learnLayers;

  function go(next: number) {
    if (next < 0 || next > LAST_STEP) return;
    setDirection(next > step ? 1 : -1);
    setStep(next);
    if (next === LAST_STEP && !hasCelebratedRef.current) {
      hasCelebratedRef.current = true;
      celebrate("You've been through the whole idea — see it applied below ↓", "concept");
    }
  }

  function continueReading() {
    document.getElementById("ask")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-center gap-2">
        {STEP_LABELS.map((label, i) => (
          <button
            key={label}
            onClick={() => go(i)}
            aria-label={label}
            className={`h-2 rounded-full transition-all ${i === step ? `w-8 ${colors.solid}` : "w-2 bg-surface-2"}`}
          />
        ))}
      </div>

      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -40 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {step === 0 && (
              <div className={`rounded-2xl p-8 text-white ${colors.solid}`}>
                <div className="mx-auto max-w-2xl">
                  <motion.span
                    initial={{ scale: 0.4, opacity: 0, rotate: -20 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 14 }}
                    className="grid size-14 place-items-center rounded-full bg-white/20 text-2xl"
                  >
                    {clusterIcon}
                  </motion.span>
                  <motion.div
                    initial="hidden"
                    animate="show"
                    variants={{ show: { transition: { staggerChildren: 0.15, delayChildren: 0.15 } } }}
                  >
                    <motion.p
                      variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
                      className="mt-4 text-xs font-semibold uppercase tracking-wide text-white/80"
                    >
                      Why this matters
                    </motion.p>
                    <motion.p
                      variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
                      className="mt-3 text-xl leading-relaxed text-balance"
                    >
                      {concept.context.hook}
                    </motion.p>
                    <motion.p
                      variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
                      className="mt-4 text-sm font-medium text-white/90"
                    >
                      {concept.context.question}
                    </motion.p>
                  </motion.div>
                </div>
              </div>
            )}

            {step === PREDICT_STEP && (
              <div className="mx-auto max-w-2xl">
                <Card accent={accent}>
                  <PredictReveal predict={concept.predict} accent={accent} onPredicted={() => setPredicted(true)} />
                </Card>
              </div>
            )}

            {step === 2 && (
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>Now try it</p>
                <p className="mb-4 mt-1 text-sm text-muted">{concept.visualizeIntro}</p>
                <VisualizationFor slug={concept.slug} />
              </div>
            )}

            {step === 3 && (
              <div className="mx-auto max-w-2xl">
                <p className="mb-2 text-center text-xs text-muted">
                  Now that you&apos;ve seen it — here&apos;s the idea in words. Tap to flip.
                </p>
                <FlipCard
                  frontLabel="Tap to see the intuition"
                  backLabel="Tap to see the one-sentence version"
                  front={
                    <Card accent={accent} className="flex flex-col justify-center">
                      <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>
                        In one sentence
                      </p>
                      <p className="mt-2 text-xl font-medium leading-relaxed text-balance">{oneSentence.body}</p>
                      <span className={`mt-5 inline-flex w-fit items-center gap-1 text-xs font-medium ${colors.text}`}>
                        Tap for the intuition →
                      </span>
                    </Card>
                  }
                  back={
                    <Card className="flex flex-col justify-center">
                      <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>The intuition</p>
                      <p className="mt-2 leading-relaxed text-muted">{intuition.body}</p>
                      <span className="mt-5 inline-flex w-fit items-center gap-1 text-xs font-medium text-muted">
                        ← Tap to flip back
                      </span>
                    </Card>
                  }
                />
              </div>
            )}

            {step === 4 && technical && (
              <div className="mx-auto max-w-2xl">
                <Card accent={accent}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Pill>For the curious</Pill>
                    {whereShowsUp && (
                      <div className="flex gap-1.5 rounded-full bg-surface-2 p-1">
                        <button
                          onClick={() => setDeepTab("technical")}
                          aria-pressed={deepTab === "technical"}
                          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                            deepTab === "technical" ? `${colors.solid} text-white` : "text-muted"
                          }`}
                        >
                          Technical
                        </button>
                        <button
                          onClick={() => setDeepTab("where")}
                          aria-pressed={deepTab === "where"}
                          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                            deepTab === "where" ? `${colors.solid} text-white` : "text-muted"
                          }`}
                        >
                          Where it shows up
                        </button>
                      </div>
                    )}
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={deepTab}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="mt-4 leading-relaxed text-muted"
                    >
                      {deepTab === "where" && whereShowsUp ? whereShowsUp.body : technical.body}
                    </motion.p>
                  </AnimatePresence>
                </Card>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <Button variant="ghost" onClick={() => go(step - 1)} disabled={step === 0}>
          ← Back
        </Button>
        <span className="text-xs text-muted">
          {step + 1} / {STEP_LABELS.length}
        </span>
        {step === LAST_STEP ? (
          <Button onClick={continueReading}>Continue reading ↓</Button>
        ) : step === PREDICT_STEP && !predicted ? (
          <Button variant="ghost" onClick={() => go(step + 1)}>
            Skip prediction →
          </Button>
        ) : (
          <Button onClick={() => go(step + 1)}>
            {step === PREDICT_STEP ? "See it in action →" : "Next →"}
          </Button>
        )}
      </div>
    </div>
  );
}
