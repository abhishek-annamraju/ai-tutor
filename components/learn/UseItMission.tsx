"use client";

import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CorrectBurst } from "@/components/ui/CorrectBurst";
import { NivCoach, type NivEmotion } from "@/components/ui/Niv";
import { ACCENT_CLASSES, type CardAccentKey } from "@/lib/theme";
import type { ApplyScenario, MissionChallenge } from "@/lib/concepts";

const SCENARIO_META = [
  { icon: "💡", label: "Everyday" },
  { icon: "🤖", label: "In ML" },
  { icon: "🌍", label: "Real-world" },
] as const;

const STAGE_DOTS = ["Everyday", "In ML", "Real-world", "Mission"];
const MISSION_STAGE = 3;

/**
 * "Use it" as a mission sequence: three think-before-reveal scenarios building up to a graded
 * on-the-job diagnosis, reusing the same visualization from the Understand step as evidence.
 */
export function UseItMission({
  applyScenarios,
  missionChallenge,
  accent,
  visualization,
  onComplete,
}: {
  applyScenarios: ApplyScenario[];
  missionChallenge: MissionChallenge;
  accent: CardAccentKey;
  visualization: ReactNode;
  onComplete: (correct: boolean) => void;
}) {
  const [stage, setStage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [revealed, setRevealed] = useState(false);
  const [chosenOption, setChosenOption] = useState<number | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const colors = ACCENT_CLASSES[accent];

  function goTo(next: number) {
    if (next < 0 || next > MISSION_STAGE) return;
    setDirection(next > stage ? 1 : -1);
    setStage(next);
    setRevealed(false);
  }

  function chooseMissionOption(i: number) {
    if (chosenOption !== null) return;
    setChosenOption(i);
    if (missionChallenge.options[i].correct) setBurstKey((k) => k + 1);
    onComplete(missionChallenge.options[i].correct);
  }

  const scenario = stage < MISSION_STAGE ? applyScenarios[stage] : null;
  const meta = stage < MISSION_STAGE ? SCENARIO_META[stage] : null;

  const missionResolved = chosenOption !== null;
  const nivEmotion: NivEmotion =
    stage < MISSION_STAGE ? "thinking"
      : missionResolved ? (missionChallenge.options[chosenOption].correct ? "celebrate" : "encourage") : "determined";
  const nivText =
    stage < MISSION_STAGE ? "Think it through, then reveal."
      : missionResolved
        ? (missionChallenge.options[chosenOption].correct ? "Case closed — brilliant! 🎉" : "Not the culprit — check the reveal.")
        : "Final mission — put it to work.";

  return (
    <div>
      <div className="mb-4 flex justify-center">
        <NivCoach emotion={nivEmotion} text={nivText} size={72} />
      </div>
      <div className="mb-4 flex items-center justify-center gap-2">
        {STAGE_DOTS.map((label, i) => (
          <button
            key={label}
            onClick={() => goTo(i)}
            aria-label={label}
            className={`h-2 rounded-full transition-all ${i === stage ? `w-8 ${colors.solid}` : "w-2 bg-surface-2"}`}
          />
        ))}
      </div>

      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={stage}
            custom={direction}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -40 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {scenario && meta && (
              <div className="mx-auto max-w-2xl">
                <Card>
                  <Pill tone={accent} className="w-fit">
                    <span aria-hidden="true">{meta.icon}</span> {meta.label}
                  </Pill>
                  <p className="mt-3 text-base leading-relaxed text-balance">{scenario.setup}</p>
                  {!revealed ? (
                    <Button variant="secondary" className="mt-4" onClick={() => setRevealed(true)}>
                      🤔 Take a guess, then reveal →
                    </Button>
                  ) : (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 border-t border-border pt-4 text-sm text-muted"
                    >
                      {scenario.payoff}
                    </motion.p>
                  )}
                </Card>
              </div>
            )}

            {stage === MISSION_STAGE && (
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>
                  🕵️ Final mission: On the job
                </p>
                <div className="mt-3">{visualization}</div>
                <Card accent={accent} className="mt-4">
                  <p className="text-base leading-relaxed text-balance">{missionChallenge.scenario}</p>
                  <p className={`mt-2 text-sm font-semibold ${colors.text}`}>{missionChallenge.task}</p>
                  <div className="relative mt-4 space-y-2">
                    <CorrectBurst burstKey={burstKey} />
                    {missionChallenge.options.map((opt, i) => {
                      const isResolved = chosenOption !== null;
                      const isChosen = i === chosenOption;
                      return (
                        <motion.button
                          key={opt.label}
                          type="button"
                          onClick={() => chooseMissionOption(i)}
                          disabled={isResolved}
                          aria-pressed={isChosen}
                          animate={isResolved && opt.correct ? { scale: [1, 1.03, 1] } : { scale: 1 }}
                          transition={{ duration: 0.35 }}
                          className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default ${
                            isResolved && opt.correct
                              ? "border-success bg-success/10"
                              : isResolved && isChosen
                                ? "border-danger bg-danger/10"
                                : "border-border bg-surface hover:border-accent/50"
                          }`}
                        >
                          {opt.label}
                        </motion.button>
                      );
                    })}
                  </div>
                  {chosenOption !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 border-t border-border pt-4"
                    >
                      <p
                        className={`text-sm font-semibold ${
                          missionChallenge.options[chosenOption].correct ? "text-success" : "text-foreground"
                        }`}
                      >
                        {missionChallenge.options[chosenOption].correct
                          ? "🕵️ Case closed — Sherlock, is that you?"
                          : "🔍 Not quite — the real culprit was hiding in plain sight."}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {missionChallenge.options[chosenOption].explanation}
                      </p>
                    </motion.div>
                  )}
                </Card>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <Button variant="ghost" onClick={() => goTo(stage - 1)} disabled={stage === 0}>
          ← Back
        </Button>
        <span className="text-xs text-muted">
          {stage + 1} / {STAGE_DOTS.length}
        </span>
        {stage < MISSION_STAGE ? (
          <Button variant={revealed ? "primary" : "ghost"} onClick={() => goTo(stage + 1)}>
            {revealed ? "Next →" : "Skip →"}
          </Button>
        ) : chosenOption !== null ? (
          <Pill tone="success">✓ Mission complete</Pill>
        ) : (
          <span className="text-xs text-muted">Choose an answer above</span>
        )}
      </div>
    </div>
  );
}
