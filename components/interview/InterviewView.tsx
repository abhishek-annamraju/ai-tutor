"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useMasteryStore } from "@/lib/mastery";
import { getConcept } from "@/lib/concepts";
import type { InterviewQuestion } from "@/lib/interview";
import type { EvaluationResult } from "@/app/api/evaluate/route";

const DIMENSION_LABELS: Record<keyof EvaluationResult["scores"], string> = {
  conceptualUnderstanding: "Conceptual understanding",
  technicalAccuracy: "Technical accuracy",
  reasoning: "Reasoning",
  communication: "Communication",
};

export function InterviewView({ question }: { question: InterviewQuestion }) {
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const bump = useMasteryStore((s) => s.bump);
  const concept = getConcept(question.relatedConcept);

  async function submit() {
    if (!answer.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.prompt,
          answer,
          rubric: question.rubric,
          conceptTitle: concept?.title,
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
      bump(question.relatedConcept, { interview: Math.round(avg * 10) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't reach the evaluator.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Pill tone="accent">Interview practice</Pill>
      <h1 className="mt-3 text-xl font-medium leading-relaxed text-balance">{question.prompt}</h1>
      {concept && <p className="mt-2 text-xs text-muted">Related concept: {concept.title}</p>}

      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        disabled={!!result}
        rows={8}
        placeholder="Explain your reasoning as if you were in the interview…"
        className="mt-6 w-full rounded-xl border border-border bg-surface/60 p-4 text-sm outline-none focus:ring-2 focus:ring-accent disabled:opacity-70"
      />

      {!result && (
        <Button className="mt-4" onClick={submit} disabled={loading || !answer.trim()}>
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
        </motion.div>
      )}
    </div>
  );
}
