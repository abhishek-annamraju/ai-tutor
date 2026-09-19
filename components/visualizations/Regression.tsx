"use client";

import { useState } from "react";

/**
 * Linear-models playground. Real computation: ordinary least-squares line fit (with a ridge λ that
 * shrinks the slope), coefficient shrinkage for ridge / lasso / elastic net (lasso zeros features out),
 * and a logistic sigmoid with a live decision boundary and accuracy. `focus` picks the panel.
 */

const XS = [1, 2, 3, 4, 5, 6, 7, 8];
const YS = [2.1, 2.9, 3.7, 4.2, 5.4, 5.9, 7.1, 7.6];

function ols(x: number[], y: number[]) {
  const n = x.length;
  const mx = x.reduce((s, v) => s + v, 0) / n;
  const my = y.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; }
  const slope = sxy / sxx;
  return { slope, intercept: my - slope * mx, mx, my, sxx };
}

function LinearFit() {
  const [lambda, setLambda] = useState(0);
  const base = ols(XS, YS);
  // Ridge shrinks the (centered) slope toward zero: slope' = Sxy / (Sxx + λ).
  const slope = (base.slope * base.sxx) / (base.sxx + lambda * 20);
  const intercept = base.my - slope * base.mx;
  const W = 300, H = 200, pad = 30;
  const xmax = 9, ymax = 9;
  const sx = (x: number) => pad + (x / xmax) * (W - pad - 8);
  const sy = (y: number) => H - pad - (y / ymax) * (H - pad - 8);
  const yhat = (x: number) => slope * x + intercept;
  const sse = XS.reduce((s, x, i) => s + (YS[i] - yhat(x)) ** 2, 0);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[320px]">
        <line x1={pad} y1={H - pad} x2={W - 8} y2={H - pad} stroke="var(--border)" />
        <line x1={pad} y1={8} x2={pad} y2={H - pad} stroke="var(--border)" />
        {XS.map((x, i) => (
          <g key={i}>
            <line x1={sx(x)} y1={sy(YS[i])} x2={sx(x)} y2={sy(yhat(x))} stroke="#e87575" strokeWidth={1} opacity={0.5} />
            <circle cx={sx(x)} cy={sy(YS[i])} r={4} fill="var(--accent)" />
          </g>
        ))}
        <line x1={sx(0)} y1={sy(yhat(0))} x2={sx(xmax)} y2={sy(yhat(xmax))} stroke="var(--accent-2)" strokeWidth={2} />
      </svg>
      <label className="mt-2 flex items-center gap-2 text-xs text-muted">ridge λ
        <input type="range" min={0} max={2} step={0.05} value={lambda} onChange={(e) => setLambda(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-8 text-right font-semibold text-foreground tabular-nums">{lambda.toFixed(2)}</span></label>
      <p className="mt-2 text-sm tabular-nums">ŷ = <b className="text-accent-2">{slope.toFixed(2)}</b>·x + <b className="text-accent-2">{intercept.toFixed(2)}</b>
        <span className="ml-2 text-xs text-muted">SSE {sse.toFixed(2)}</span></p>
      <p className="mt-1 text-xs text-muted">Least squares picks the line minimizing squared residuals (red). Raising λ shrinks the slope toward 0.</p>
    </div>
  );
}

const COEFS = [2.0, -1.4, 0.8, 0.35, -0.12];
const CNAMES = ["x₁", "x₂", "x₃", "x₄", "x₅"];

function Shrinkage({ kind }: { kind: "ridge" | "lasso" | "elastic" }) {
  const [lambda, setLambda] = useState(0.3);
  const shr = COEFS.map((w) => {
    if (kind === "ridge") return w / (1 + lambda);
    if (kind === "lasso") return Math.sign(w) * Math.max(Math.abs(w) - lambda, 0);
    // elastic net: soft-threshold then ridge-shrink
    return (Math.sign(w) * Math.max(Math.abs(w) - lambda * 0.5, 0)) / (1 + lambda * 0.5);
  });
  const nz = shr.filter((w) => Math.abs(w) > 1e-6).length;
  const maxAbs = Math.max(...COEFS.map(Math.abs));
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="space-y-1.5">
        {shr.map((w, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-6 text-xs text-muted">{CNAMES[i]}</span>
            <div className="relative h-4 flex-1 rounded bg-surface-2">
              <div className="absolute inset-y-0 left-1/2 w-px bg-border" />
              <div className="absolute inset-y-0 rounded" style={{ background: Math.abs(w) < 1e-6 ? "#e87575" : "var(--accent)", left: w < 0 ? `${50 + (w / maxAbs) * 50}%` : "50%", width: `${(Math.abs(w) / maxAbs) * 50}%` }} />
            </div>
            <span className="w-10 text-right text-[11px] tabular-nums" style={{ color: Math.abs(w) < 1e-6 ? "#e87575" : "var(--foreground)" }}>{w.toFixed(2)}</span>
          </div>
        ))}
      </div>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">penalty λ
        <input type="range" min={0} max={2} step={0.05} value={lambda} onChange={(e) => setLambda(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-8 text-right font-semibold text-foreground tabular-nums">{lambda.toFixed(2)}</span></label>
      <p className="mt-1 text-xs text-muted">
        {kind === "ridge" && `Ridge (L2) shrinks all coefficients smoothly toward 0 — ${nz}/5 still nonzero.`}
        {kind === "lasso" && `Lasso (L1) drives coefficients to exactly 0 — only ${nz}/5 survive (feature selection).`}
        {kind === "elastic" && `Elastic net blends L1 + L2: some exact zeros (${nz}/5 left) plus smooth shrinkage.`}
      </p>
    </div>
  );
}

const LPTS = [
  { x: -2.5, y: 0 }, { x: -1.8, y: 0 }, { x: -1.2, y: 0 }, { x: -0.6, y: 1 }, { x: -0.2, y: 0 },
  { x: 0.3, y: 1 }, { x: 0.9, y: 0 }, { x: 1.4, y: 1 }, { x: 2.0, y: 1 }, { x: 2.6, y: 1 },
];

function Logistic() {
  const [b, setB] = useState(0);
  const [w, setW] = useState(2);
  const sig = (x: number) => 1 / (1 + Math.exp(-w * (x - b)));
  const acc = LPTS.filter((p) => (sig(p.x) >= 0.5 ? 1 : 0) === p.y).length / LPTS.length;
  const W = 300, H = 190, pad = 26;
  const sx = (x: number) => pad + ((x + 3) / 6) * (W - pad - 8);
  const sy = (p: number) => H - pad - p * (H - pad - 12);
  const curve = Array.from({ length: 61 }, (_, i) => -3 + i * 0.1).map((x, i) => `${i ? "L" : "M"} ${sx(x).toFixed(1)} ${sy(sig(x)).toFixed(1)}`).join(" ");
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[320px]">
        <line x1={pad} y1={sy(0)} x2={W - 8} y2={sy(0)} stroke="var(--border)" />
        <line x1={pad} y1={sy(0.5)} x2={W - 8} y2={sy(0.5)} stroke="var(--muted)" strokeDasharray="3 3" opacity={0.5} />
        <line x1={sx(b)} y1={8} x2={sx(b)} y2={sy(0)} stroke="var(--accent-2)" strokeDasharray="3 3" />
        <path d={curve} fill="none" stroke="var(--accent)" strokeWidth={2} />
        {LPTS.map((p, i) => <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={4} fill={p.y === 1 ? "#7adcf2" : "#f3b562"} />)}
      </svg>
      <div className="mt-2 space-y-2">
        <label className="flex items-center gap-2 text-xs text-muted">boundary
          <input type="range" min={-2} max={2} step={0.1} value={b} onChange={(e) => setB(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /></label>
        <label className="flex items-center gap-2 text-xs text-muted">steepness
          <input type="range" min={0.5} max={6} step={0.1} value={w} onChange={(e) => setW(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /></label>
      </div>
      <p className="mt-1 text-sm">accuracy = <b className="tabular-nums text-accent">{(acc * 100).toFixed(0)}%</b> <span className="text-xs text-muted">— the sigmoid maps any input to a probability; 0.5 is the decision boundary.</span></p>
    </div>
  );
}

export default function Regression({ focus = "linear" }: { focus?: string }) {
  if (focus === "ridge") return <Shrinkage kind="ridge" />;
  if (focus === "lasso") return <Shrinkage kind="lasso" />;
  if (focus === "elastic" || focus === "regularization") return <Shrinkage kind="elastic" />;
  if (focus === "logistic") return <Logistic />;
  return <LinearFit />;
}
