"use client";

import { useMemo, useState } from "react";

/**
 * MLOps-foundations playground — a real model-decay-and-retrain simulator. A deployed model's accuracy
 * decays as data drifts (exponential toward a floor); retraining on a cadence resets it to peak. The
 * weekly accuracy, the mean over the horizon, and the retrain count (a cost proxy) are all computed, so
 * the cadence trade-off is visible. `focus` shifts the framing (drift vs retraining vs tech-debt).
 */

const PEAK = 0.94, FLOOR = 0.60, HORIZON = 52;

function simulate(cadence: number, drift: number) {
  const acc: number[] = [];
  const retrains: number[] = [];
  let sinceRetrain = 0;
  for (let w = 0; w < HORIZON; w++) {
    if (cadence > 0 && w > 0 && w % cadence === 0) { sinceRetrain = 0; retrains.push(w); }
    acc.push(FLOOR + (PEAK - FLOOR) * Math.exp(-drift * sinceRetrain));
    sinceRetrain++;
  }
  const mean = acc.reduce((s, v) => s + v, 0) / acc.length;
  return { acc, retrains, mean, count: retrains.length };
}

export default function DriftRetrain({ focus = "lifecycle" }: { focus?: string }) {
  const [cadence, setCadence] = useState(8);
  const [drift, setDrift] = useState(0.12);
  const sim = useMemo(() => simulate(cadence, drift), [cadence, drift]);
  const base = useMemo(() => simulate(0, drift), [drift]); // never retrain
  const W = 300, H = 150, pad = 28;
  const x = (w: number) => pad + (w / (HORIZON - 1)) * (W - pad - 6);
  const y = (a: number) => H - pad - ((a - FLOOR) / (PEAK - FLOOR)) * (H - pad - 8);

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <label className="flex items-center gap-2 text-xs text-muted">retrain every
        <input type="range" min={0} max={26} value={cadence} onChange={(e) => setCadence(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-16 text-right font-semibold text-foreground">{cadence === 0 ? "never" : `${cadence} wk`}</span></label>
      <label className="mt-1 flex items-center gap-2 text-xs text-muted">drift rate
        <input type="range" min={0.02} max={0.4} step={0.02} value={drift} onChange={(e) => setDrift(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-10 text-right font-semibold text-foreground">{drift.toFixed(2)}</span></label>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label="model accuracy over time with retraining">
        <line x1={pad} y1={H - pad} x2={W - 6} y2={H - pad} stroke="var(--border)" />
        <line x1={pad} y1={8} x2={pad} y2={H - pad} stroke="var(--border)" />
        <text x={pad - 4} y={y(PEAK) + 3} fontSize="7" fill="var(--muted)" textAnchor="end">{(PEAK * 100).toFixed(0)}%</text>
        <text x={pad - 4} y={y(FLOOR) + 3} fontSize="7" fill="var(--muted)" textAnchor="end">{(FLOOR * 100).toFixed(0)}%</text>
        {/* never-retrain baseline */}
        <polyline fill="none" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="3 3" points={base.acc.map((a, w) => `${x(w)},${y(a)}`).join(" ")} />
        {/* retrain markers */}
        {sim.retrains.map((w) => <line key={w} x1={x(w)} y1={8} x2={x(w)} y2={H - pad} stroke="var(--accent)" strokeWidth="0.75" opacity="0.4" />)}
        {/* accuracy with retraining */}
        <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={sim.acc.map((a, w) => `${x(w)},${y(a)}`).join(" ")} />
        <text x={W / 2} y={H - 2} fontSize="8" fill="var(--muted)" textAnchor="middle">weeks in production</text>
      </svg>

      <dl className="mt-1 grid grid-cols-3 gap-2 text-center text-xs">
        <div><dt className="text-muted">mean accuracy</dt><dd className="font-mono font-semibold text-foreground">{(sim.mean * 100).toFixed(1)}%</dd></div>
        <div><dt className="text-muted">retrains</dt><dd className="font-mono font-semibold text-foreground">{sim.count}</dd></div>
        <div><dt className="text-muted">no-retrain</dt><dd className="font-mono font-semibold text-muted">{(base.mean * 100).toFixed(1)}%</dd></div>
      </dl>

      <p className="mt-2 text-xs text-muted">A model isn&apos;t done at deploy: as the world drifts from its training data, accuracy decays (dashed line). Retraining resets it, but each retrain costs compute and risk. Picking the cadence — often triggered by <strong className="text-foreground">monitoring</strong>, not a calendar — is the core ongoing job of MLOps.</p>
    </div>
  );
}
