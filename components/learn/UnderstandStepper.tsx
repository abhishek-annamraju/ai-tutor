"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { VisualizationFor } from "@/components/visualizations";
import { ACCENT_CLASSES, type CardAccentKey } from "@/lib/theme";
import type { ConceptMeta } from "@/lib/concepts";

const STEP_LABELS = ["Why it matters", "The idea", "See it in action", "Going deeper"];

export function UnderstandStepper({ concept, accent }: { concept: ConceptMeta; accent: CardAccentKey }) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const colors = ACCENT_CLASSES[accent];
  const [oneSentence, intuition, , technical, whereShowsUp] = concept.learnLayers;

  function go(next: number) {
    if (next < 0 || next > STEP_LABELS.length - 1) return;
    setDirection(next > step ? 1 : -1);
    setStep(next);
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
                <p className="text-xs font-semibold uppercase tracking-wide text-white/80">Why this matters</p>
                <p className="mt-3 text-xl leading-relaxed text-balance">{concept.context.hook}</p>
                <p className="mt-4 text-sm font-medium text-white/90">{concept.context.question}</p>
              </div>
            )}

            {step === 1 && (
              <Card accent={accent}>
                <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>In one sentence</p>
                <p className="mt-2 text-xl font-medium leading-relaxed text-balance">{oneSentence.body}</p>
                <div className="mt-5 border-t border-border/60 pt-4">
                  <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>The intuition</p>
                  <p className="mt-2 leading-relaxed text-muted">{intuition.body}</p>
                </div>
              </Card>
            )}

            {step === 2 && (
              <div>
                <p className="mb-3 text-sm text-muted">{concept.visualizeIntro}</p>
                <div className={`mb-4 rounded-xl border border-dashed p-4 ${colors.border} ${colors.soft}`}>
                  <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>Think first</p>
                  <p className="mt-1 text-sm">{concept.interactPrompt}</p>
                </div>
                <Card>
                  <VisualizationFor slug={concept.slug} />
                </Card>
              </div>
            )}

            {step === 3 && technical && (
              <Card accent={accent}>
                <Pill>For the curious</Pill>
                <p className={`mt-4 text-xs font-semibold uppercase tracking-wide ${colors.text}`}>Technical</p>
                <p className="mt-2 leading-relaxed text-muted">{technical.body}</p>
                {whereShowsUp && (
                  <div className="mt-5 border-t border-border/60 pt-4">
                    <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>Where this shows up</p>
                    <p className="mt-2 leading-relaxed text-muted">{whereShowsUp.body}</p>
                  </div>
                )}
              </Card>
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
        <Button onClick={() => go(step + 1)} disabled={step === STEP_LABELS.length - 1}>
          Next →
        </Button>
      </div>
    </div>
  );
}
