"use client";

import { useState } from "react";

/**
 * Modern-ML playground — every panel is real computation on fixed data:
 *  - forecast: additive decomposition (least-squares trend + averaged seasonal index) extrapolated forward
 *  - causal:   difference-in-differences counterfactual and the estimated treatment effect
 *  - uplift:   per-segment uplift = P(y|treat) − P(y|control), ranked, with cumulative incremental gain
 *  - automl:   a real model search — polynomial degree swept, winner chosen by held-out validation error
 * `focus` picks the panel.
 */

const W = 280, H = 170, PAD = 24;

// ---- shared least-squares line fit ----
function fitLine(xs: number[], ys: number[]) {
  const n = xs.length;
  const mx = xs.reduce((s, v) => s + v, 0) / n;
  const my = ys.reduce((s, v) => s + v, 0) / n;
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) ** 2; }
  const slope = den === 0 ? 0 : num / den;
  return { slope, intercept: my - slope * mx };
}

// ================= FORECAST =================
const N = 36, TRAIN = 24, TRUE_PERIOD = 12;
// fixed deterministic series: level + slope·t + seasonal + tiny repeatable wobble
const SERIES = Array.from({ length: N }, (_, t) => {
  const wob = [0.3, -0.4, 0.2, -0.1, 0.35, -0.25, 0.15, -0.3, 0.25, -0.15, 0.1, -0.2][t % 12];
  return 4 + 0.18 * t + 2.4 * Math.sin((2 * Math.PI * t) / TRUE_PERIOD) + wob;
});

function Forecast() {
  const [period, setPeriod] = useState(TRUE_PERIOD);
  const trainT = Array.from({ length: TRAIN }, (_, i) => i);
  const trainY = SERIES.slice(0, TRAIN);
  const { slope, intercept } = fitLine(trainT, trainY);
  // seasonal index = mean detrended residual per phase (real additive decomposition)
  const seasonal = Array.from({ length: period }, () => 0);
  const counts = Array.from({ length: period }, () => 0);
  trainT.forEach((t) => { const r = trainY[t] - (intercept + slope * t); seasonal[t % period] += r; counts[t % period]++; });
  for (let p = 0; p < period; p++) seasonal[p] = counts[p] ? seasonal[p] / counts[p] : 0;
  const pred = (t: number) => intercept + slope * t + seasonal[t % period];
  const forecast = Array.from({ length: N }, (_, t) => pred(t));
  // forecast error on the held-out future
  const mae = SERIES.slice(TRAIN).reduce((s, y, i) => s + Math.abs(y - forecast[TRAIN + i]), 0) / (N - TRAIN);

  const all = [...SERIES, ...forecast];
  const lo = Math.min(...all), hi = Math.max(...all);
  const px = (t: number) => PAD + (t / (N - 1)) * (W - 2 * PAD);
  const py = (v: number) => H - PAD - ((v - lo) / (hi - lo)) * (H - 2 * PAD);
  const line = (arr: number[], from: number, to: number) => arr.slice(from, to).map((v, i) => `${i === 0 ? "M" : "L"}${px(from + i).toFixed(1)},${py(v).toFixed(1)}`).join(" ");

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border border-border">
        <line x1={px(TRAIN - 0.5)} y1={PAD - 6} x2={px(TRAIN - 0.5)} y2={H - PAD} stroke="var(--border)" strokeWidth={1} strokeDasharray="3 3" />
        <text x={px(TRAIN - 0.5) + 3} y={PAD + 2} fontSize={7} fill="var(--muted)">forecast →</text>
        {/* true future, faded */}
        {SERIES.slice(TRAIN).map((v, i) => <circle key={`tr${i}`} cx={px(TRAIN + i)} cy={py(v)} r={2.4} fill="var(--muted)" opacity={0.5} />)}
        {/* observed */}
        {trainY.map((v, i) => <circle key={`ob${i}`} cx={px(i)} cy={py(v)} r={2.6} fill="var(--accent)" />)}
        {/* fitted over observed + forecast into future */}
        <path d={line(forecast, 0, TRAIN)} fill="none" stroke="var(--accent)" strokeWidth={1.6} opacity={0.7} />
        <path d={line(forecast, TRAIN - 1, N)} fill="none" stroke="#f3b562" strokeWidth={2} strokeDasharray="4 3" />
      </svg>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">assumed season length
        <input type="range" min={2} max={14} value={period} onChange={(e) => setPeriod(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-6 text-right font-semibold text-foreground">{period}</span></label>
      <p className="mt-1 text-xs text-muted">Trend is fit by least squares; the seasonal index averages the leftover wobble per phase. Forecast error on the hidden future: <b className="text-foreground">{mae.toFixed(2)}</b>. Match the season length to the data and the dashed forecast snaps onto the faded true points.</p>
    </div>
  );
}

// ================= CAUSAL (difference-in-differences) =================
const CN = 24, T0 = 12;
const CONTROL = Array.from({ length: CN }, (_, t) => 10 + 0.25 * t + [0.2, -0.3, 0.1, -0.15, 0.25, -0.2][t % 6]);

function Causal() {
  const [effect, setEffect] = useState(3);
  // treated tracks control (parallel trend) pre-period, then gets a real step lift after T0
  const treated = CONTROL.map((c, t) => c + 2 + (t >= T0 ? effect : 0) + [0.15, -0.2, 0.1, -0.1, 0.2, -0.15][t % 6] * 0.5);
  // DiD counterfactual: what treated would be if it kept moving parallel to control
  const cf = CONTROL.map((c) => treated[T0 - 1] + (c - CONTROL[T0 - 1]));
  // estimated effect = mean(treated − counterfactual) over the post period
  const est = treated.slice(T0).reduce((s, y, i) => s + (y - cf[T0 + i]), 0) / (CN - T0);

  const all = [...CONTROL, ...treated];
  const lo = Math.min(...all) - 0.5, hi = Math.max(...all) + 0.5;
  const px = (t: number) => PAD + (t / (CN - 1)) * (W - 2 * PAD);
  const py = (v: number) => H - PAD - ((v - lo) / (hi - lo)) * (H - 2 * PAD);
  const path = (arr: number[], from = 0) => arr.slice(from).map((v, i) => `${i === 0 ? "M" : "L"}${px(from + i).toFixed(1)},${py(v).toFixed(1)}`).join(" ");

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border border-border">
        <line x1={px(T0)} y1={PAD - 6} x2={px(T0)} y2={H - PAD} stroke="var(--border)" strokeWidth={1} strokeDasharray="3 3" />
        <text x={px(T0) + 3} y={PAD + 2} fontSize={7} fill="var(--muted)">intervention</text>
        {/* effect shading between counterfactual and treated, post period */}
        {treated.slice(T0).map((v, i) => (
          <line key={`e${i}`} x1={px(T0 + i)} y1={py(cf[T0 + i])} x2={px(T0 + i)} y2={py(v)} stroke="#a6d98b" strokeWidth={2} opacity={0.4} />
        ))}
        <path d={path(CONTROL)} fill="none" stroke="var(--muted)" strokeWidth={1.6} />
        <path d={path(cf, T0 - 1)} fill="none" stroke="#f3b562" strokeWidth={1.6} strokeDasharray="4 3" />
        <path d={path(treated)} fill="none" stroke="var(--accent)" strokeWidth={2} />
      </svg>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">true effect Δ
        <input type="range" min={0} max={6} step={0.5} value={effect} onChange={(e) => setEffect(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-8 text-right font-semibold text-foreground">{effect.toFixed(1)}</span></label>
      <p className="mt-1 text-xs text-muted"><span style={{ color: "var(--accent)" }}>■</span> treated · <span style={{ color: "var(--muted)" }}>■</span> control · <span style={{ color: "#f3b562" }}>▦</span> counterfactual. Difference-in-differences reads the gap after the intervention against the parallel-trend counterfactual — estimated effect <b className="text-foreground">{est.toFixed(2)}</b> tracks the true Δ.</p>
    </div>
  );
}

// ================= UPLIFT =================
type Seg = { name: string; rt: number; rc: number; size: number };
const SEGS: Seg[] = [
  { name: "A", rt: 0.42, rc: 0.20, size: 1000 },
  { name: "B", rt: 0.55, rc: 0.30, size: 800 },
  { name: "C", rt: 0.34, rc: 0.33, size: 1200 },
  { name: "D", rt: 0.28, rc: 0.40, size: 600 }, // sleeping dog: treatment hurts
  { name: "E", rt: 0.60, rc: 0.25, size: 500 },
];

function Uplift() {
  const [k, setK] = useState(2);
  const ranked = [...SEGS].map((s) => ({ ...s, uplift: s.rt - s.rc })).sort((a, b) => b.uplift - a.uplift);
  const targeted = ranked.slice(0, k);
  const incremental = targeted.reduce((s, seg) => s + seg.uplift * seg.size, 0);
  const maxAbs = Math.max(...ranked.map((s) => Math.abs(s.uplift)));
  const bw = (W - 2 * PAD) / ranked.length;
  const mid = H / 2;

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border border-border">
        <line x1={PAD} y1={mid} x2={W - PAD} y2={mid} stroke="var(--border)" strokeWidth={1} />
        {ranked.map((s, i) => {
          const h = (Math.abs(s.uplift) / maxAbs) * (H / 2 - PAD);
          const pos = s.uplift >= 0;
          const on = i < k;
          return (
            <g key={s.name}>
              <rect x={PAD + i * bw + bw * 0.15} y={pos ? mid - h : mid} width={bw * 0.7} height={h}
                fill={pos ? "#a6d98b" : "#e07a7a"} opacity={on ? 0.95 : 0.35} stroke={on ? "var(--foreground)" : "none"} strokeWidth={on ? 1 : 0} />
              <text x={PAD + i * bw + bw / 2} y={H - PAD + 10} fontSize={8} fill="var(--muted)" textAnchor="middle">{s.name}</text>
              <text x={PAD + i * bw + bw / 2} y={pos ? mid - h - 3 : mid + h + 9} fontSize={7} fill="var(--foreground)" textAnchor="middle">{(s.uplift * 100).toFixed(0)}%</text>
            </g>
          );
        })}
      </svg>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">segments to target
        <input type="range" min={0} max={5} value={k} onChange={(e) => setK(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-4 text-right font-semibold text-foreground">{k}</span></label>
      <p className="mt-1 text-xs text-muted">Uplift = treated response − control response, per segment. Target the top {k} by uplift and expected extra conversions ≈ <b className="text-foreground">{Math.round(incremental)}</b>. Segment D is a <b>sleeping dog</b> — treating it <i>lowers</i> response, so uplift ranking keeps it last.</p>
    </div>
  );
}

// ================= AUTOML (model search) =================
const AN = 16;
const AX = Array.from({ length: AN }, (_, i) => i / (AN - 1));
// underlying gentle cubic + fixed noise; split into train / validation
const AY = AX.map((x, i) => 0.4 + 1.6 * x - 1.2 * x * x + 0.6 * x * x * x + [0.06, -0.05, 0.04, -0.07, 0.05, -0.03, 0.06, -0.04, 0.05, -0.06, 0.03, -0.05, 0.04, -0.06, 0.05, -0.04][i]);
const TRN = AX.map((_, i) => i % 2 === 0);

// least-squares polynomial fit via normal equations (small degrees, gaussian elimination)
function polyfit(xs: number[], ys: number[], deg: number): number[] {
  const m = deg + 1;
  const A = Array.from({ length: m }, () => Array(m).fill(0));
  const b = Array(m).fill(0);
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < m; c++) A[r][c] = xs.reduce((s, x) => s + x ** (r + c), 0);
    b[r] = xs.reduce((s, x, i) => s + ys[i] * x ** r, 0);
  }
  for (let c = 0; c < m; c++) {
    let piv = c;
    for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]]; [b[c], b[piv]] = [b[piv], b[c]];
    const d = A[c][c] || 1e-9;
    for (let r = 0; r < m; r++) { if (r === c) continue; const f = A[r][c] / d; for (let k2 = c; k2 < m; k2++) A[r][k2] -= f * A[c][k2]; b[r] -= f * b[c]; }
  }
  return b.map((v, i) => v / (A[i][i] || 1e-9));
}
const evalPoly = (co: number[], x: number) => co.reduce((s, c, i) => s + c * x ** i, 0);

function AutoML() {
  const [budget, setBudget] = useState(7);
  const trX = AX.filter((_, i) => TRN[i]), trY = AY.filter((_, i) => TRN[i]);
  const vaX = AX.filter((_, i) => !TRN[i]), vaY = AY.filter((_, i) => !TRN[i]);
  const rmse = (co: number[], xs: number[], ys: number[]) => Math.sqrt(xs.reduce((s, x, i) => s + (evalPoly(co, x) - ys[i]) ** 2, 0) / xs.length);
  const trials = Array.from({ length: budget }, (_, d) => {
    const co = polyfit(trX, trY, d + 1);
    return { deg: d + 1, co, train: rmse(co, trX, trY), val: rmse(co, vaX, vaY) };
  });
  const best = trials.reduce((a, b) => (b.val < a.val ? b : a), trials[0]);

  const maxErr = Math.max(...trials.flatMap((t) => [t.train, t.val]));
  const bx = (d: number) => PAD + ((d - 1) / Math.max(1, budget - 1)) * (W - 2 * PAD);
  const by = (e: number) => H - PAD - (e / maxErr) * (H - 2 * PAD);
  const mk = (key: "train" | "val") => trials.map((t, i) => `${i === 0 ? "M" : "L"}${bx(t.deg).toFixed(1)},${by(t[key]).toFixed(1)}`).join(" ");

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border border-border">
        <line x1={bx(best.deg)} y1={PAD - 6} x2={bx(best.deg)} y2={H - PAD} stroke="#a6d98b" strokeWidth={1.5} strokeDasharray="3 3" />
        <path d={mk("train")} fill="none" stroke="var(--muted)" strokeWidth={1.6} />
        <path d={mk("val")} fill="none" stroke="var(--accent)" strokeWidth={2} />
        {trials.map((t) => <circle key={t.deg} cx={bx(t.deg)} cy={by(t.val)} r={2.4} fill={t.deg === best.deg ? "#a6d98b" : "var(--accent)"} />)}
        <text x={bx(best.deg)} y={H - PAD + 10} fontSize={8} fill="#4a8f3c" textAnchor="middle">pick: deg {best.deg}</text>
      </svg>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">search budget (max degree)
        <input type="range" min={2} max={9} value={budget} onChange={(e) => setBudget(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-4 text-right font-semibold text-foreground">{budget}</span></label>
      <p className="mt-1 text-xs text-muted"><span style={{ color: "var(--muted)" }}>■</span> train error keeps dropping; <span style={{ color: "var(--accent)" }}>■</span> validation error is the real judge. AutoML sweeps every candidate and auto-selects the one that minimizes held-out error — here degree <b className="text-foreground">{best.deg}</b>, not the most complex.</p>
    </div>
  );
}

export default function Timeseries({ focus = "forecast" }: { focus?: string }) {
  if (focus === "causal") return <Causal />;
  if (focus === "uplift") return <Uplift />;
  if (focus === "automl") return <AutoML />;
  return <Forecast />;
}
