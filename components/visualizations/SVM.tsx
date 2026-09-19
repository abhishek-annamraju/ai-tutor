"use client";

import { useState } from "react";

/**
 * Kernel-methods playground — real computation on fixed points:
 * a linear max-margin separator (with margin lines and support vectors), RBF/polynomial kernel
 * decision regions from a live kernel classifier, support-vector regression with an ε-tube, the hinge
 * loss curve, and a one-class novelty boundary. `focus` picks the panel.
 */

type Pt = { x: number; y: number; c: 1 | -1 };
// Roughly linearly separable for the margin view; the kernel view bends around the overlap.
const PTS: Pt[] = [
  { x: 0.2, y: 0.3, c: -1 }, { x: 0.3, y: 0.25, c: -1 }, { x: 0.25, y: 0.45, c: -1 }, { x: 0.4, y: 0.35, c: -1 },
  { x: 0.35, y: 0.55, c: -1 }, { x: 0.15, y: 0.5, c: -1 }, { x: 0.48, y: 0.5, c: -1 },
  { x: 0.7, y: 0.7, c: 1 }, { x: 0.8, y: 0.6, c: 1 }, { x: 0.65, y: 0.55, c: 1 }, { x: 0.78, y: 0.78, c: 1 },
  { x: 0.6, y: 0.72, c: 1 }, { x: 0.85, y: 0.5, c: 1 }, { x: 0.55, y: 0.62, c: 1 },
];

function LinearMargin() {
  const m0 = PTS.filter((p) => p.c === -1);
  const m1 = PTS.filter((p) => p.c === 1);
  const mean = (a: Pt[]) => ({ x: a.reduce((s, p) => s + p.x, 0) / a.length, y: a.reduce((s, p) => s + p.y, 0) / a.length });
  const c0 = mean(m0), c1 = mean(m1);
  let wx = c1.x - c0.x, wy = c1.y - c0.y;
  const norm = Math.hypot(wx, wy); wx /= norm; wy /= norm;
  const mid = { x: (c0.x + c1.x) / 2, y: (c0.y + c1.y) / 2 };
  const b = -(wx * mid.x + wy * mid.y);
  const f = (p: { x: number; y: number }) => wx * p.x + wy * p.y + b;
  const margin = Math.min(...PTS.map((p) => Math.abs(f(p))));
  const S = 200;
  // decision line: wx*x + wy*y + b = 0 → draw across the box
  const lineAt = (off: number) => {
    // points where f = off: param by x
    const pts: { x: number; y: number }[] = [];
    for (const x of [0, 1]) { const y = (-b - wx * x - off) / wy; if (y >= -0.2 && y <= 1.2) pts.push({ x, y }); }
    for (const y of [0, 1]) { const x = (-b - wy * y - off) / wx; if (x >= -0.2 && x <= 1.2) pts.push({ x, y }); }
    return pts.slice(0, 2);
  };
  const draw = (off: number, dash: string, op: number) => {
    const l = lineAt(off); if (l.length < 2) return null;
    return <line x1={l[0].x * S} y1={S - l[0].y * S} x2={l[1].x * S} y2={S - l[1].y * S} stroke="var(--accent-2)" strokeWidth={2} strokeDasharray={dash} opacity={op} />;
  };
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox="0 0 200 200" className="w-full max-w-[280px] rounded-lg border border-border">
        {draw(0, "", 1)}
        {draw(margin, "4 3", 0.6)}
        {draw(-margin, "4 3", 0.6)}
        {PTS.map((p, i) => {
          const sv = Math.abs(Math.abs(f(p)) - margin) < 0.02;
          return <circle key={i} cx={p.x * S} cy={S - p.y * S} r={sv ? 6 : 4} fill={p.c === 1 ? "#1c6f86" : "#b5701f"} stroke={sv ? "#5de0e6" : "#fff"} strokeWidth={sv ? 2 : 0.8} />;
        })}
      </svg>
      <p className="mt-2 text-xs text-muted">The SVM picks the line with the <b>widest margin</b> to the nearest points. Those closest points (ringed) are the <b>support vectors</b> — the only ones that define the boundary.</p>
    </div>
  );
}

function Kernel({ kind }: { kind: "rbf" | "poly" }) {
  const [gamma, setGamma] = useState(kind === "rbf" ? 12 : 2);
  const K = (a: { x: number; y: number }, b: Pt) => kind === "rbf" ? Math.exp(-gamma * ((a.x - b.x) ** 2 + (a.y - b.y) ** 2)) : (1 + a.x * b.x + a.y * b.y) ** gamma;
  const f = (x: number, y: number) => PTS.reduce((s, p) => s + p.c * K({ x, y }, p), 0);
  const G = 18, S = 200, cells = [];
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const v = f((i + 0.5) / G, (j + 0.5) / G);
    cells.push(<rect key={`${i}-${j}`} x={(i / G) * S} y={S - ((j + 1) / G) * S} width={S / G} height={S / G} fill={v >= 0 ? "#7adcf2" : "#f3b562"} opacity={0.22} />);
  }
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox="0 0 200 200" className="w-full max-w-[280px] rounded-lg border border-border">
        {cells}
        {PTS.map((p, i) => <circle key={i} cx={p.x * S} cy={S - p.y * S} r={4} fill={p.c === 1 ? "#1c6f86" : "#b5701f"} stroke="#fff" strokeWidth={0.8} />)}
      </svg>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">{kind === "rbf" ? "γ (RBF width)" : "degree"}
        <input type="range" min={kind === "rbf" ? 2 : 1} max={kind === "rbf" ? 40 : 5} step={kind === "rbf" ? 1 : 1} value={gamma} onChange={(e) => setGamma(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-6 text-right font-semibold text-foreground">{gamma}</span></label>
      <p className="mt-1 text-xs text-muted">
        {kind === "rbf" ? "The kernel trick bends the boundary without ever leaving 2D. High γ → tight bumps around points (overfit); low γ → smooth." : "A polynomial kernel curves the boundary; higher degree = more flexible, more overfit-prone."}
      </p>
    </div>
  );
}

function SVR() {
  const XS = [1, 2, 3, 4, 5, 6, 7, 8];
  const YS = [2.2, 2.8, 3.9, 4.1, 5.3, 5.8, 7.2, 7.5];
  const [eps, setEps] = useState(0.5);
  const n = XS.length;
  const mx = XS.reduce((s, v) => s + v, 0) / n, my = YS.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (XS[i] - mx) * (YS[i] - my); sxx += (XS[i] - mx) ** 2; }
  const slope = sxy / sxx, b = my - slope * mx;
  const W = 300, H = 190, pad = 26;
  const sx = (x: number) => pad + (x / 9) * (W - pad - 8);
  const sy = (y: number) => H - pad - (y / 9) * (H - pad - 8);
  const yh = (x: number) => slope * x + b;
  const inside = XS.filter((x, i) => Math.abs(YS[i] - yh(x)) <= eps).length;
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[320px]">
        <polygon points={`${sx(0)},${sy(yh(0) + eps)} ${sx(9)},${sy(yh(9) + eps)} ${sx(9)},${sy(yh(9) - eps)} ${sx(0)},${sy(yh(0) - eps)}`} fill="var(--accent)" opacity={0.12} />
        <line x1={sx(0)} y1={sy(yh(0))} x2={sx(9)} y2={sy(yh(9))} stroke="var(--accent-2)" strokeWidth={2} />
        {XS.map((x, i) => <circle key={i} cx={sx(x)} cy={sy(YS[i])} r={4} fill={Math.abs(YS[i] - yh(x)) <= eps ? "#6ba0b3" : "#e87575"} />)}
      </svg>
      <label className="mt-2 flex items-center gap-2 text-xs text-muted">ε (tube width)
        <input type="range" min={0.1} max={2} step={0.1} value={eps} onChange={(e) => setEps(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-8 text-right font-semibold text-foreground tabular-nums">{eps.toFixed(1)}</span></label>
      <p className="mt-1 text-xs text-muted">SVR fits a tube: points inside (grey) cost nothing; only those outside (red, the support vectors) shape the fit. {inside}/{n} inside.</p>
    </div>
  );
}

function Hinge() {
  const W = 300, H = 170, pad = 28;
  const loss = (m: number) => Math.max(0, 1 - m);
  const ms = Array.from({ length: 61 }, (_, i) => -2 + i * 0.1);
  const sx = (m: number) => pad + ((m + 2) / 5) * (W - pad - 8);
  const sy = (v: number) => H - pad - (v / 3) * (H - pad - 8);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[320px]">
        <line x1={pad} y1={H - pad} x2={W - 8} y2={H - pad} stroke="var(--border)" />
        <line x1={sx(1)} y1={8} x2={sx(1)} y2={H - pad} stroke="var(--muted)" strokeDasharray="3 3" opacity={0.5} />
        <path d={ms.map((m, i) => `${i ? "L" : "M"} ${sx(m).toFixed(1)} ${sy(loss(m)).toFixed(1)}`).join(" ")} fill="none" stroke="var(--accent)" strokeWidth={2} />
        <text x={sx(1) - 6} y={H - 10} fontSize={9} fill="var(--muted)">margin=1</text>
        <text x={pad} y={14} fontSize={9} fill="var(--muted)">loss</text>
      </svg>
      <p className="mt-2 text-xs text-muted">Hinge loss = max(0, 1 − margin). It&apos;s zero once a point is correctly classified beyond the margin, and grows linearly for violations — this is what SVMs minimize.</p>
    </div>
  );
}

function OneClass() {
  const [thr, setThr] = useState(0.4);
  const cluster = PTS.filter((p) => p.c === 1);
  const novel = [{ x: 0.2, y: 0.85 }, { x: 0.9, y: 0.15 }];
  const dens = (x: number, y: number) => cluster.reduce((s, p) => s + Math.exp(-25 * ((x - p.x) ** 2 + (y - p.y) ** 2)), 0) / cluster.length;
  const G = 18, S = 200, cells = [];
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const inside = dens((i + 0.5) / G, (j + 0.5) / G) >= thr;
    if (inside) cells.push(<rect key={`${i}-${j}`} x={(i / G) * S} y={S - ((j + 1) / G) * S} width={S / G} height={S / G} fill="#7adcf2" opacity={0.18} />);
  }
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox="0 0 200 200" className="w-full max-w-[280px] rounded-lg border border-border">
        {cells}
        {cluster.map((p, i) => <circle key={i} cx={p.x * S} cy={S - p.y * S} r={4} fill="#1c6f86" stroke="#fff" strokeWidth={0.8} />)}
        {novel.map((p, i) => <circle key={`n${i}`} cx={p.x * S} cy={S - p.y * S} r={6} fill="#e87575" stroke="#fff" strokeWidth={0.8} />)}
      </svg>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">boundary tightness
        <input type="range" min={0.1} max={0.8} step={0.05} value={thr} onChange={(e) => setThr(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /></label>
      <p className="mt-1 text-xs text-muted">One-class SVM learns a boundary around the normal data (blue). Points outside it (red) are flagged as novel/anomalous — trained on one class only.</p>
    </div>
  );
}

export default function SVM({ focus = "svm" }: { focus?: string }) {
  if (focus === "rbf-kernel" || focus === "kernel-trick" || focus === "kernel-pca") return <Kernel kind="rbf" />;
  if (focus === "polynomial-kernel") return <Kernel kind="poly" />;
  if (focus === "support-vector-regression") return <SVR />;
  if (focus === "hinge-loss") return <Hinge />;
  if (focus === "one-class-svm") return <OneClass />;
  return <LinearMargin />;
}
