"use client";

import { useState } from "react";

/**
 * Distance-based models playground — real computation on fixed points:
 * kNN decision regions with a k slider and leave-one-out accuracy; kernel density estimation with a
 * bandwidth slider; and a local-outlier-factor style flag from k-NN distances. `focus` picks the panel.
 */

type Pt = { x: number; y: number; c: 0 | 1 };
const PTS: Pt[] = [
  { x: 0.25, y: 0.3, c: 0 }, { x: 0.32, y: 0.42, c: 0 }, { x: 0.18, y: 0.28, c: 0 }, { x: 0.4, y: 0.25, c: 0 },
  { x: 0.3, y: 0.5, c: 0 }, { x: 0.22, y: 0.4, c: 0 }, { x: 0.45, y: 0.4, c: 0 }, { x: 0.5, y: 0.3, c: 1 },
  { x: 0.72, y: 0.68, c: 1 }, { x: 0.8, y: 0.6, c: 1 }, { x: 0.68, y: 0.78, c: 1 }, { x: 0.82, y: 0.75, c: 1 },
  { x: 0.6, y: 0.62, c: 1 }, { x: 0.75, y: 0.5, c: 1 }, { x: 0.58, y: 0.72, c: 1 }, { x: 0.55, y: 0.55, c: 0 },
];
const d2 = (a: { x: number; y: number }, b: { x: number; y: number }) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

function knnClassify(x: number, y: number, k: number, exclude = -1): 0 | 1 {
  const order = PTS.map((p, i) => ({ i, d: d2({ x, y }, p) })).filter((o) => o.i !== exclude).sort((a, b) => a.d - b.d).slice(0, k);
  const ones = order.filter((o) => PTS[o.i].c === 1).length;
  return ones * 2 >= k ? 1 : 0;
}

function KNNPanel({ focus }: { focus: string }) {
  const [k, setK] = useState(3);
  const G = 16;
  const cells = [];
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const c = knnClassify((i + 0.5) / G, (j + 0.5) / G, k);
    cells.push(<rect key={`${i}-${j}`} x={(i / G) * 200} y={200 - ((j + 1) / G) * 200} width={200 / G} height={200 / G} fill={c === 1 ? "#7adcf2" : "#f3b562"} opacity={0.22} />);
  }
  const looAcc = PTS.filter((p, i) => knnClassify(p.x, p.y, k, i) === p.c).length / PTS.length;
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox="0 0 200 200" className="w-full max-w-[280px] rounded-lg border border-border">
        {cells}
        {PTS.map((p, i) => <circle key={i} cx={p.x * 200} cy={200 - p.y * 200} r={4} fill={p.c === 1 ? "#1c6f86" : "#b5701f"} stroke="#fff" strokeWidth={0.8} />)}
      </svg>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">k neighbors
        <input type="range" min={1} max={11} step={2} value={k} onChange={(e) => setK(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-4 text-right font-semibold text-foreground">{k}</span></label>
      <p className="mt-1 text-sm">leave-one-out accuracy = <b className="tabular-nums text-accent">{(looAcc * 100).toFixed(0)}%</b></p>
      <p className="mt-1 text-xs text-muted">
        {focus === "approximate-nearest-neighbors" || focus === "nearest-neighbor-search" || focus === "kd-trees" || focus === "ball-trees" || focus === "similarity-search"
          ? "Brute-force checks every point; KD/Ball-trees and ANN indexes find these neighbors far faster at scale."
          : "Small k = jagged, noise-sensitive regions; large k = smoother but blurrier boundaries."}
      </p>
    </div>
  );
}

function KDEPanel() {
  const data = [0.15, 0.2, 0.24, 0.28, 0.32, 0.62, 0.68, 0.72, 0.78, 0.82];
  const [h, setH] = useState(0.06);
  const W = 300, H = 160, pad = 24;
  const kern = (u: number) => Math.exp(-0.5 * u * u) / Math.sqrt(2 * Math.PI);
  const dens = (x: number) => data.reduce((s, xi) => s + kern((x - xi) / h), 0) / (data.length * h);
  const xs = Array.from({ length: 101 }, (_, i) => i / 100);
  const maxD = Math.max(...xs.map(dens));
  const sx = (x: number) => pad + x * (W - pad - 8);
  const sy = (v: number) => H - pad - (v / maxD) * (H - pad - 12);
  const path = xs.map((x, i) => `${i ? "L" : "M"} ${sx(x).toFixed(1)} ${sy(dens(x)).toFixed(1)}`).join(" ");
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[320px]">
        <line x1={pad} y1={H - pad} x2={W - 8} y2={H - pad} stroke="var(--border)" />
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2} />
        {data.map((x, i) => <circle key={i} cx={sx(x)} cy={H - pad} r={3} fill="var(--accent-2)" />)}
      </svg>
      <label className="mt-2 flex items-center gap-2 text-xs text-muted">bandwidth h
        <input type="range" min={0.02} max={0.2} step={0.01} value={h} onChange={(e) => setH(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-8 text-right font-semibold text-foreground tabular-nums">{h.toFixed(2)}</span></label>
      <p className="mt-1 text-xs text-muted">KDE sums a smooth bump over each point. Small h → spiky (overfit); large h → over-smoothed, hiding the two clusters.</p>
    </div>
  );
}

function LOFPanel() {
  const pts = [...PTS, { x: 0.5, y: 0.9, c: 0 as const }, { x: 0.05, y: 0.95, c: 0 as const }];
  const k = 4;
  const kdist = (i: number) => {
    const ds = pts.map((p, j) => (j === i ? Infinity : Math.sqrt(d2(pts[i], p)))).sort((a, b) => a - b).slice(0, k);
    return ds.reduce((s, v) => s + v, 0) / k;
  };
  const scores = pts.map((_, i) => kdist(i));
  const med = [...scores].sort((a, b) => a - b)[Math.floor(scores.length / 2)];
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox="0 0 200 200" className="w-full max-w-[280px] rounded-lg border border-border">
        {pts.map((p, i) => {
          const outlier = scores[i] > med * 2;
          return <circle key={i} cx={p.x * 200} cy={200 - p.y * 200} r={outlier ? 6 : 4} fill={outlier ? "#e87575" : "#6ba0b3"} stroke="#fff" strokeWidth={0.8} />;
        })}
      </svg>
      <p className="mt-2 text-xs text-muted">Local Outlier Factor compares each point&apos;s local density to its neighbors&apos;. Points in sparse regions (red) score high — outliers relative to their surroundings, not just globally.</p>
    </div>
  );
}

export default function KNN({ focus = "knn" }: { focus?: string }) {
  if (focus === "kernel-density-estimation") return <KDEPanel />;
  if (focus === "local-outlier-factor") return <LOFPanel />;
  return <KNNPanel focus={focus} />;
}
