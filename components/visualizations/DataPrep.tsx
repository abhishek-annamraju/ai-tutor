"use client";

import { useState } from "react";

/**
 * Data-preparation playground. Every number is computed live from a small real sample:
 * numeric transforms (min–max, z-score, robust) with their stats and outlier flags, categorical
 * encodings (label / one-hot / target), and class-imbalance resampling. `focus` picks the panel.
 */

const NUMERIC = ["scaling", "standardization", "normalization", "outliers", "imputation", "leakage"];
const CATEGORICAL = ["label", "one-hot", "target"];

// A small income-like sample (in $k) with one clear outlier.
const SAMPLE = [32, 38, 41, 44, 45, 47, 49, 52, 58, 120];

const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
const std = (a: number[]) => {
  const m = mean(a);
  return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length);
};
const quantile = (a: number[], q: number) => {
  const s = [...a].sort((x, y) => x - y);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (pos - lo);
};

function NumberLine({ values, accent, fmt = (v: number) => v.toFixed(0), flags }: { values: number[]; accent: string; fmt?: (v: number) => string; flags?: boolean[] }) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const W = 320;
  const x = (v: number) => 8 + ((v - lo) / span) * (W - 16);
  return (
    <svg viewBox={`0 0 ${W} 46`} className="w-full">
      <line x1={8} y1={30} x2={W - 8} y2={30} stroke="var(--border)" strokeWidth={1} />
      {values.map((v, i) => (
        <g key={i}>
          <circle cx={x(v)} cy={30} r={flags?.[i] ? 6 : 4.5} fill={flags?.[i] ? "#e87575" : accent} opacity={0.9} />
        </g>
      ))}
      <text x={8} y={44} fontSize={9} fill="var(--muted)">{fmt(lo)}</text>
      <text x={W - 8} y={44} fontSize={9} fill="var(--muted)" textAnchor="end">{fmt(hi)}</text>
    </svg>
  );
}

function Numeric({ focus }: { focus: string }) {
  const initial = focus === "standardization" ? "z" : focus === "outliers" || focus === "imputation" || focus === "leakage" ? "raw" : "minmax";
  const [mode, setMode] = useState<"raw" | "minmax" | "z" | "robust">(initial as never);
  const [impute, setImpute] = useState<"mean" | "median">("median");

  const m = mean(SAMPLE);
  const sd = std(SAMPLE);
  const q1 = quantile(SAMPLE, 0.25);
  const q3 = quantile(SAMPLE, 0.75);
  const iqr = q3 - q1;
  const med = quantile(SAMPLE, 0.5);
  const flags = SAMPLE.map((x) => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr);

  const transformed =
    mode === "minmax"
      ? SAMPLE.map((x) => (x - Math.min(...SAMPLE)) / (Math.max(...SAMPLE) - Math.min(...SAMPLE)))
      : mode === "z"
        ? SAMPLE.map((x) => (x - m) / sd)
        : mode === "robust"
          ? SAMPLE.map((x) => (x - med) / iqr)
          : SAMPLE;
  const fmt = mode === "raw" ? (v: number) => `$${v.toFixed(0)}k` : (v: number) => v.toFixed(2);

  const imputed = [...SAMPLE.slice(0, 9), impute === "mean" ? mean(SAMPLE.slice(0, 9)) : quantile(SAMPLE.slice(0, 9), 0.5)];

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      {focus === "imputation" ? (
        <>
          <p className="mb-2 text-xs text-muted">The 10th reading is <b>missing</b>. Fill it from the other nine:</p>
          <div className="mb-3 flex gap-2">
            {(["median", "mean"] as const).map((k) => (
              <button key={k} onClick={() => setImpute(k)} className={`rounded-lg border px-3 py-1 text-xs ${impute === k ? "border-accent bg-accent-soft text-accent" : "border-border"}`}>{k}</button>
            ))}
          </div>
          <NumberLine values={imputed} accent="var(--accent)" fmt={(v) => `$${v.toFixed(0)}k`} flags={imputed.map((_, i) => i === 9)} />
          <p className="mt-2 text-xs text-muted">Filled value: <b className="text-foreground">${imputed[9].toFixed(1)}k</b>. Median resists the $120k outlier; the mean is dragged up by it.</p>
        </>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-2">
            {(["raw", "minmax", "z", "robust"] as const).map((k) => (
              <button key={k} onClick={() => setMode(k)} className={`rounded-lg border px-3 py-1 text-xs ${mode === k ? "border-accent bg-accent-soft text-accent" : "border-border"}`}>
                {k === "raw" ? "Raw" : k === "minmax" ? "Min–max 0–1" : k === "z" ? "Standardize z" : "Robust (median/IQR)"}
              </button>
            ))}
          </div>
          <NumberLine values={transformed} accent="var(--accent)" fmt={fmt} flags={focus === "outliers" ? flags : undefined} />
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { l: "mean", v: `$${m.toFixed(0)}k` },
              { l: "std", v: `$${sd.toFixed(0)}k` },
              { l: "median", v: `$${med.toFixed(0)}k` },
              { l: "IQR", v: `$${iqr.toFixed(0)}k` },
            ].map((s) => (
              <div key={s.l} className="rounded-lg border border-border bg-surface-2 p-2">
                <p className="text-[10px] uppercase tracking-wide text-muted">{s.l}</p>
                <p className="text-sm font-semibold tabular-nums">{s.v}</p>
              </div>
            ))}
          </div>
          {focus === "outliers" && <p className="mt-2 text-xs text-muted">Red = outside [Q1 − 1.5·IQR, Q3 + 1.5·IQR]. The $120k point is flagged.</p>}
          {focus === "leakage" && <p className="mt-2 text-xs text-muted">Fit the scaler on the <b>training</b> split only — using the whole dataset&apos;s min/max/mean leaks test information into training.</p>}
        </>
      )}
    </div>
  );
}

const CATS = [
  { c: "red", y: 1 },
  { c: "green", y: 0 },
  { c: "blue", y: 1 },
  { c: "red", y: 0 },
  { c: "green", y: 1 },
  { c: "red", y: 1 },
];
const UNIQ = ["red", "green", "blue"];

function Categorical({ focus }: { focus: string }) {
  const [mode, setMode] = useState<"label" | "one-hot" | "target">(focus as never);
  const targetMean: Record<string, number> = {};
  UNIQ.forEach((c) => {
    const ys = CATS.filter((r) => r.c === c).map((r) => r.y);
    targetMean[c] = ys.reduce((s, y) => s + y, 0) / ys.length;
  });
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="mb-3 flex flex-wrap gap-2">
        {(["label", "one-hot", "target"] as const).map((k) => (
          <button key={k} onClick={() => setMode(k)} className={`rounded-lg border px-3 py-1 text-xs ${mode === k ? "border-accent bg-accent-soft text-accent" : "border-border"}`}>
            {k === "label" ? "Label" : k === "one-hot" ? "One-hot" : "Target"}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-muted">
            <tr>
              <th className="py-1 pr-3">colour</th>
              {mode === "label" && <th className="py-1 pr-3">code</th>}
              {mode === "one-hot" && UNIQ.map((c) => <th key={c} className="py-1 pr-3">is_{c}</th>)}
              {mode === "target" && <th className="py-1 pr-3">target mean</th>}
              <th className="py-1">y</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {CATS.map((r, i) => (
              <tr key={i} className="border-t border-border">
                <td className="py-1 pr-3 font-medium">{r.c}</td>
                {mode === "label" && <td className="py-1 pr-3 text-accent">{UNIQ.indexOf(r.c)}</td>}
                {mode === "one-hot" && UNIQ.map((c) => <td key={c} className="py-1 pr-3 text-accent">{r.c === c ? 1 : 0}</td>)}
                {mode === "target" && <td className="py-1 pr-3 text-accent">{targetMean[r.c].toFixed(2)}</td>}
                <td className="py-1">{r.y}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">
        {mode === "label" && "One integer per category — compact, but implies a false order (blue > green > red)."}
        {mode === "one-hot" && "One binary column per category — no false order, but widens the table."}
        {mode === "target" && "Each category → its mean target. Powerful, but leaks the label unless computed inside CV folds."}
      </p>
    </div>
  );
}

function Imbalance() {
  const [resample, setResample] = useState<"none" | "over" | "under">("none");
  const base = { A: 90, B: 10 };
  const counts = resample === "over" ? { A: 90, B: 90 } : resample === "under" ? { A: 10, B: 10 } : base;
  const maxc = Math.max(counts.A, counts.B);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="mb-3 flex flex-wrap gap-2">
        {([["none", "Raw 90:10"], ["over", "Oversample B"], ["under", "Undersample A"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setResample(k)} className={`rounded-lg border px-3 py-1 text-xs ${resample === k ? "border-accent bg-accent-soft text-accent" : "border-border"}`}>{l}</button>
        ))}
      </div>
      <div className="space-y-2">
        {(["A", "B"] as const).map((c) => (
          <div key={c} className="flex items-center gap-2">
            <span className="w-16 text-xs text-muted">Class {c}</span>
            <div className="h-5 flex-1 overflow-hidden rounded bg-surface-2">
              <div className="h-full rounded" style={{ width: `${(counts[c] / maxc) * 100}%`, background: c === "A" ? "#7adcf2" : "#f3b562" }} />
            </div>
            <span className="w-8 text-right text-xs tabular-nums">{counts[c]}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">A classifier can score 90% accuracy by always predicting A. Balancing the classes makes it actually learn the minority.</p>
    </div>
  );
}

export default function DataPrep({ focus = "scaling" }: { focus?: string }) {
  if (focus === "imbalance") return <Imbalance />;
  if (CATEGORICAL.includes(focus)) return <Categorical focus={focus} />;
  if (NUMERIC.includes(focus)) return <Numeric focus={focus} />;
  return <Numeric focus="scaling" />;
}
