"use client";

import { useState } from "react";

// Bayes updating, computed live: a base rate (prior), how often the evidence shows when the
// hypothesis is true (sensitivity) vs. when it's false (false-positive rate), and the resulting
// posterior. The famous "rare disease + accurate test = still unlikely" result falls out directly.
export default function ProbBayes({ focus = "bayes" }: { focus?: string }) {
  const [prior, setPrior] = useState(0.02); // P(H)
  const [sens, setSens] = useState(0.9); // P(E|H)
  const [fpr, setFpr] = useState(0.08); // P(E|¬H)

  const num = sens * prior;
  const evidence = num + fpr * (1 - prior); // P(E)
  const posterior = evidence === 0 ? 0 : num / evidence;

  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  const Row = (label: string, val: number, set: (n: number) => void, tone: string) => (
    <label className="block">
      <div className="flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span className="font-semibold tabular-nums" style={{ color: tone }}>{pct(val)}</span>
      </div>
      <input type="range" min={0} max={1} step={0.01} value={val} onChange={(e) => set(+e.target.value)} className="w-full accent-[color:var(--accent)]" />
    </label>
  );

  return (
    <div className="rounded-2xl border border-border bg-surface p-4" data-focus={focus}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-3">
          {Row("Prior — P(H): base rate", prior, setPrior, "#7adcf2")}
          {Row("Likelihood — P(E | H): test true-positive", sens, setSens, "#a6d98b")}
          {Row("P(E | ¬H): false-positive rate", fpr, setFpr, "#f3b562")}
          <p className="pt-1 text-xs text-muted">
            Bayes: P(H | E) = P(E | H)·P(H) / P(E)
          </p>
        </div>
        <div>
          <div className="space-y-3">
            <Bar label="Prior belief  P(H)" value={prior} tone="#7adcf2" />
            <Bar label="Posterior  P(H | E)" value={posterior} tone="#5de0e6" big />
          </div>
          <p className="mt-3 rounded-lg border border-border bg-surface-2 p-3 text-xs text-muted">
            After seeing the evidence, belief moved from{" "}
            <b className="text-foreground">{pct(prior)}</b> to{" "}
            <b style={{ color: "#5de0e6" }}>{pct(posterior)}</b>.{" "}
            {prior < 0.1 && posterior < 0.6
              ? "Even an accurate test leaves a rare hypothesis unlikely — the base rate dominates."
              : "Evidence and base rate combine into the updated belief."}
          </p>
        </div>
      </div>
    </div>
  );
}

function Bar({ label, value, tone, big }: { label: string; value: number; tone: string; big?: boolean }) {
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="text-muted">{label}</span>
        <span className="font-semibold tabular-nums" style={{ color: tone }}>{(value * 100).toFixed(1)}%</span>
      </div>
      <div className={`mt-1 overflow-hidden rounded-full bg-surface-2 ${big ? "h-4" : "h-2.5"}`}>
        <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${value * 100}%`, background: tone }} />
      </div>
    </div>
  );
}
