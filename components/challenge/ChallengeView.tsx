"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Niv } from "@/components/ui/Niv";
import { VisualizationFor } from "@/components/visualizations";
import { useMasteryStore } from "@/lib/mastery";
import { useCreditsStore } from "@/lib/credits";
import type { Challenge } from "@/lib/challenges";

export function ChallengeView({ challenge }: { challenge: Challenge }) {
  const router = useRouter();
  const [chosen, setChosen] = useState<string | null>(null);
  const bump = useMasteryStore((s) => s.bump);
  const award = useCreditsStore((s) => s.award);

  const chosenOption = challenge.options.find((o) => o.id === chosen);

  function choose(id: string) {
    if (chosen) return;
    setChosen(id);
    const opt = challenge.options.find((o) => o.id === id);
    if (opt?.correct) {
      bump(challenge.relatedConcept, { application: 80 });
      award("challenge", `challenge:${challenge.id}`, "Correct challenge answer");
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4 -ml-2">
        ← Back
      </Button>
      <Pill tone="danger">Model failure</Pill>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-balance">{challenge.title}</h1>
      <p className="mt-3 text-muted">{challenge.scenario}</p>
      <p className="mt-2 text-sm font-medium text-accent">{challenge.task}</p>

      <Card className="mt-6">
        <VisualizationFor slug={challenge.relatedConcept} />
      </Card>

      <div className="mt-8 space-y-2">
        <p className="text-sm font-medium">What&apos;s the most likely cause?</p>
        {challenge.options.map((opt) => {
          const revealed = chosen !== null;
          const isChosen = chosen === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => choose(opt.id)}
              disabled={revealed}
              className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                revealed && opt.correct
                  ? "border-success bg-success/10"
                  : revealed && isChosen
                    ? "border-danger bg-danger/10"
                    : "border-border bg-background hover:border-accent/50"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {chosenOption && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
          <Card className={chosenOption.correct ? "border-success/40" : "border-danger/40"}>
            <div className="flex items-start gap-3">
              <Niv emotion={chosenOption.correct ? "correct" : "encourage"} size={76} />
              <div>
                <p className="text-sm font-semibold">{chosenOption.correct ? "Nailed it! 🎯 Correct diagnosis" : "Not quite — that's how we learn."}</p>
                <p className="mt-1 text-sm text-muted">{chosenOption.explanation}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
