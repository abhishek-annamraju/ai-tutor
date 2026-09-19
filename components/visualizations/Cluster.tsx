"use client";

import { useState } from "react";

/**
 * Probabilistic-models playground — real computation on fixed 2D points:
 * Gaussian mixture models fit by Expectation–Maximization (watch the components move over iterations),
 * and a Gaussian naive-Bayes classifier whose decision regions come from per-class Gaussians.
 * `focus` picks the panel.
 */

type Pt = { x: number; y: number; c?: 0 | 1 };
const BLOBS: Pt[] = [
  { x: 0.25, y: 0.3 }, { x: 0.3, y: 0.4 }, { x: 0.2, y: 0.28 }, { x: 0.35, y: 0.35 }, { x: 0.28, y: 0.22 }, { x: 0.22, y: 0.45 },
  { x: 0.7, y: 0.68 }, { x: 0.75, y: 0.6 }, { x: 0.68, y: 0.75 }, { x: 0.8, y: 0.7 }, { x: 0.72, y: 0.55 }, { x: 0.78, y: 0.8 },
  { x: 0.5, y: 0.5 }, { x: 0.55, y: 0.42 }, { x: 0.45, y: 0.6 }, { x: 0.6, y: 0.35 },
];
const LABELED: Pt[] = BLOBS.map((p) => ({ ...p, c: p.x + p.y < 0.95 ? 0 : 1 }));

const g1 = (x: number, mu: number, v: number) => Math.exp(-((x - mu) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);
const S = 200;

type Comp = { mx: number; my: number; vx: number; vy: number; w: number };
function runEM(k: number, iters: number): { comps: Comp[]; assign: number[] } {
  // deterministic init spread across the box
  let comps: Comp[] = Array.from({ length: k }, (_, i) => ({ mx: 0.3 + 0.4 * (i / Math.max(1, k - 1)), my: 0.3 + 0.4 * ((i % 2) ? 1 : 0), vx: 0.04, vy: 0.04, w: 1 / k }));
  for (let t = 0; t < iters; t++) {
    const R = BLOBS.map((p) => {
      const num = comps.map((c) => c.w * g1(p.x, c.mx, c.vx) * g1(p.y, c.my, c.vy));
      const z = num.reduce((s, v) => s + v, 0) || 1e-9;
      return num.map((v) => v / z);
    });
    comps = comps.map((_, ci) => {
      const nk = R.reduce((s, r) => s + r[ci], 0) || 1e-9;
      const mx = R.reduce((s, r, i) => s + r[ci] * BLOBS[i].x, 0) / nk;
      const my = R.reduce((s, r, i) => s + r[ci] * BLOBS[i].y, 0) / nk;
      const vx = Math.max(0.002, R.reduce((s, r, i) => s + r[ci] * (BLOBS[i].x - mx) ** 2, 0) / nk);
      const vy = Math.max(0.002, R.reduce((s, r, i) => s + r[ci] * (BLOBS[i].y - my) ** 2, 0) / nk);
      return { mx, my, vx, vy, w: nk / BLOBS.length };
    });
  }
  const assign = BLOBS.map((p) => {
    const post = comps.map((c) => c.w * g1(p.x, c.mx, c.vx) * g1(p.y, c.my, c.vy));
    return post.indexOf(Math.max(...post));
  });
  return { comps, assign };
}

const CCOL = ["#7adcf2", "#f3b562", "#a6d98b", "#c6a6f2"];

function GMM({ isEM }: { isEM: boolean }) {
  const [k, setK] = useState(2);
  const [iters, setIters] = useState(isEM ? 1 : 6);
  const { comps, assign } = runEM(k, iters);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox="0 0 200 200" className="w-full max-w-[280px] rounded-lg border border-border">
        {comps.map((c, i) => (
          <ellipse key={i} cx={c.mx * S} cy={S - c.my * S} rx={Math.sqrt(c.vx) * 2 * S} ry={Math.sqrt(c.vy) * 2 * S} fill={CCOL[i]} opacity={0.12} stroke={CCOL[i]} strokeWidth={1} />
        ))}
        {BLOBS.map((p, i) => <circle key={i} cx={p.x * S} cy={S - p.y * S} r={4} fill={CCOL[assign[i]]} stroke="#fff" strokeWidth={0.6} />)}
        {comps.map((c, i) => <circle key={`m${i}`} cx={c.mx * S} cy={S - c.my * S} r={3} fill={CCOL[i]} stroke="#04121d" strokeWidth={1.5} />)}
      </svg>
      <div className="mt-3 space-y-2">
        <label className="flex items-center gap-2 text-xs text-muted">components k
          <input type="range" min={1} max={4} value={k} onChange={(e) => setK(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
          <span className="w-4 text-right font-semibold text-foreground">{k}</span></label>
        <label className="flex items-center gap-2 text-xs text-muted">EM iterations
          <input type="range" min={0} max={10} value={iters} onChange={(e) => setIters(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
          <span className="w-5 text-right font-semibold text-foreground">{iters}</span></label>
      </div>
      <p className="mt-1 text-xs text-muted">
        {isEM ? "EM alternates: E-step assigns soft responsibilities, M-step re-fits each Gaussian. Step iterations up and watch it converge." : "A GMM models data as a blend of Gaussians (soft clusters), fit by EM. Each point gets a probability of belonging to each component."}
      </p>
    </div>
  );
}

function NaiveBayes() {
  const cls = [0, 1].map((c) => {
    const pts = LABELED.filter((p) => p.c === c);
    const mean = (f: "x" | "y") => pts.reduce((s, p) => s + p[f], 0) / pts.length;
    const mx = mean("x"), my = mean("y");
    const vx = Math.max(0.004, pts.reduce((s, p) => s + (p.x - mx) ** 2, 0) / pts.length);
    const vy = Math.max(0.004, pts.reduce((s, p) => s + (p.y - my) ** 2, 0) / pts.length);
    return { mx, my, vx, vy, prior: pts.length / LABELED.length };
  });
  const post = (x: number, y: number, c: number) => cls[c].prior * g1(x, cls[c].mx, cls[c].vx) * g1(y, cls[c].my, cls[c].vy);
  const G = 18, cells = [];
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const x = (i + 0.5) / G, y = (j + 0.5) / G;
    const c = post(x, y, 1) >= post(x, y, 0) ? 1 : 0;
    cells.push(<rect key={`${i}-${j}`} x={(i / G) * S} y={S - ((j + 1) / G) * S} width={S / G} height={S / G} fill={c === 1 ? "#7adcf2" : "#f3b562"} opacity={0.2} />);
  }
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox="0 0 200 200" className="w-full max-w-[280px] rounded-lg border border-border">
        {cells}
        {LABELED.map((p, i) => <circle key={i} cx={p.x * S} cy={S - p.y * S} r={4} fill={p.c === 1 ? "#1c6f86" : "#b5701f"} stroke="#fff" strokeWidth={0.8} />)}
      </svg>
      <p className="mt-2 text-xs text-muted">Gaussian naive Bayes fits one Gaussian per feature per class (assuming features independent), then labels each point by the class with the higher posterior — a simple, fast, probabilistic boundary.</p>
    </div>
  );
}

export default function Cluster({ focus = "gmm" }: { focus?: string }) {
  if (focus === "naive-bayes") return <NaiveBayes />;
  if (focus === "em") return <GMM isEM />;
  return <GMM isEM={false} />;
}
