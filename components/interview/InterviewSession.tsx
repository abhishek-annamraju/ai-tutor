"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { CorrectBurst } from "@/components/ui/CorrectBurst";
import { Niv, NivCoach } from "@/components/ui/Niv";
import { useMasteryStore } from "@/lib/mastery";
import { useCreditsStore } from "@/lib/credits";
import { useCelebration } from "@/lib/celebration";
import { getConcept, CONCEPT_ORDER } from "@/lib/concepts";
import type { InterviewQuiz, InterviewQuestion } from "@/lib/interview";
import type { EvaluationResult } from "@/app/api/evaluate/route";

const DIMENSION_LABELS: Record<keyof EvaluationResult["scores"], string> = {
  conceptualUnderstanding: "Conceptual understanding",
  technicalAccuracy: "Technical accuracy",
  reasoning: "Reasoning",
  communication: "Communication",
};

/**
 * Interview practice for one concept: a quick MCQ round (mirrors CheckpointView's stepper exactly
 * — same choose/reveal/next pattern), then an optional "bonus: deep dive" free-text stage for
 * concepts that have one, graded by /api/evaluate. Finishing the MCQs alone sets the concept's
 * `interview` mastery; finishing the deep dive too blends both signals instead of one clobbering
 * the other.
 */
export function InterviewSession({ quiz, deepDive }: { quiz: InterviewQuiz; deepDive?: InterviewQuestion }) {
  const router = useRouter();
  const concept = getConcept(quiz.conceptSlug)!;
  const bump = useMasteryStore((s) => s.bump);
  const award = useCreditsStore((s) => s.award);
  const celebrate = useCelebration((s) => s.trigger);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [mcqDone, setMcqDone] = useState(false);
  const [mcqPct, setMcqPct] = useState(0);
  const [burstKey, setBurstKey] = useState(0);

  const [showDeepDive, setShowDeepDive] = useState(false);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluationResult | null>(null);

  const question = quiz.questions[index];
  const isLast = index === quiz.questions.length - 1;

  const orderIdx = CONCEPT_ORDER.indexOf(quiz.conceptSlug);
  const nextSlug = orderIdx < CONCEPT_ORDER.length - 1 ? CONCEPT_ORDER[orderIdx + 1] : undefined;

  function choose(optionIdx: number) {
    if (selected !== null) return;
    setSelected(optionIdx);
    if (optionIdx === question.correctIndex) {
      setScore((s) => s + 1);
      setBurstKey((k) => k + 1);
      award("interview", `interview-q:${quiz.conceptSlug}:${question.id}`, "Correct interview question");
    }
  }

  function next() {
    if (isLast) {
      const pct = Math.round((score / quiz.questions.length) * 100);
      bump(quiz.conceptSlug, { interview: pct });
      celebrate(
        pct >= 70
          ? `${concept.emoji} Interview-ready on ${concept.shortLabel} — ${pct}%!`
          : `${concept.emoji} ${concept.shortLabel} round done — ${pct}%. Review and retry anytime.`,
        "concept"
      );
      setMcqPct(pct);
      setMcqDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  }

  async function submitDeepDive() {
    if (!deepDive || !answer.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: deepDive.prompt,
          answer,
          rubric: deepDive.rubric,
          conceptTitle: concept.title,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Evaluation failed.");
      setResult(data);
      const avg =
        (data.scores.conceptualUnderstanding +
          data.scores.technicalAccuracy +
          data.scores.reasoning +
          data.scores.communication) /
        4;
      bump(quiz.conceptSlug, { interview: Math.round((mcqPct + avg * 10) / 2) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't reach the evaluator.");
    } finally {
      setLoading(false);
    }
  }

  if (mcqDone && !showDeepDive) {
    const headline = mcqPct >= 90 ? "🏆 Flawless run!" : mcqPct >= 70 ? "🎉 Interview-ready!" : "💪 Good attempt";
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <NivCoach
          emotion={mcqPct >= 70 ? "cheer" : "determined"}
          text={mcqPct >= 90 ? "Flawless — interview-ready! 🎉" : mcqPct >= 70 ? "Interview-ready — nice work!" : "Good attempt — review and retry to lock it in."}
          size={150}
          className="mb-6 justify-center"
        />
        <p className="text-lg font-semibold">{headline}</p>
        <p className="mt-2 text-5xl font-semibold">{mcqPct}%</p>
        <p className="mt-2 text-muted">
          {score} / {quiz.questions.length} correct on {concept.title}
        </p>
        <ProgressBar value={mcqPct} className="mx-auto mt-6 max-w-xs" />

        {deepDive && (
          <Card className="mt-8 text-left">
            <Pill tone="accent-2" className="mb-2">
              🎁 Bonus: deep dive
            </Pill>
            <p className="text-sm text-muted">
              Want to go deeper? Answer one open-ended question and get graded on understanding, accuracy, and
              reasoning.
            </p>
            <Button className="mt-3" variant="secondary" onClick={() => setShowDeepDive(true)}>
              Try the deep dive →
            </Button>
          </Card>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/interview">
            <Button variant="ghost">← All concepts</Button>
          </Link>
          {nextSlug && (
            <Link href={`/interview/${nextSlug}`}>
              <Button>{getConcept(nextSlug)!.shortLabel} →</Button>
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (showDeepDive && deepDive) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <Pill tone="accent-2">🎁 Bonus: deep dive</Pill>
        <h1 className="mt-3 text-xl font-medium leading-relaxed text-balance">{deepDive.prompt}</h1>
        <p className="mt-2 text-xs text-muted">Related concept: {concept.title}</p>

        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={!!result}
          rows={8}
          placeholder="Explain your reasoning as if you were in the interview…"
          className="mt-6 w-full rounded-xl border border-border bg-surface/60 p-4 text-sm outline-none focus:ring-2 focus:ring-accent disabled:opacity-70"
        />

        {!result && (
          <Button className="mt-4" onClick={submitDeepDive} disabled={loading || !answer.trim()}>
            {loading ? "Grading…" : "Submit answer"}
          </Button>
        )}
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}

        {result && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-4">
            <Card>
              <p className="mb-4 text-sm font-semibold">Scorecard</p>
              <div className="space-y-3">
                {(Object.keys(DIMENSION_LABELS) as (keyof EvaluationResult["scores"])[]).map((key) => (
                  <div key={key}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-muted">{DIMENSION_LABELS[key]}</span>
                      <span className="font-mono">{result.scores[key]}/10</span>
                    </div>
                    <ProgressBar value={result.scores[key] * 10} />
                  </div>
                ))}
              </div>
            </Card>

            {result.missedPoints.length > 0 && (
              <Card>
                <p className="mb-2 text-sm font-semibold">You missed</p>
                <ul className="list-inside list-disc space-y-1 text-sm text-muted">
                  {result.missedPoints.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </Card>
            )}

            <Card>
              <p className="mb-1 text-sm font-semibold">Feedback</p>
              <p className="text-sm text-muted">{result.feedback}</p>
            </Card>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/interview">
                <Button variant="ghost">← All concepts</Button>
              </Link>
              {nextSlug && (
                <Link href={`/interview/${nextSlug}`}>
                  <Button>{getConcept(nextSlug)!.shortLabel} →</Button>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4 -ml-2">
        ← Back
      </Button>
      <p className="text-sm text-muted">
        {concept.emoji} {concept.title} · Question {index + 1} of {quiz.questions.length}
      </p>
      <ProgressBar value={((index + 1) / quiz.questions.length) * 100} className="mt-2" />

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
              Interview-Prep
            </Pill>
            <p className="text-lg font-medium text-balance">{question.prompt}</p>

            <div className="relative mt-5 space-y-2">
              <CorrectBurst burstKey={burstKey} />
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
