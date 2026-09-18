"use client";

import { useEffect, useState } from "react";

// Gradient descent on a real loss curve. Adjust learning rate and momentum, pick a convex or a
// bumpy (non-convex) landscape, and watch the ball step downhill — or overshoot and diverge.
const W = 340, Hh = 200, PADX = 16, PADY = 14, XR = 3.2;

type Curve = "convex" | "nonconvex";
const CURVES: Record<Curve, { f: (x: number) => number; g: (x: number) => number; label: string; yr: number }> = {
  convex: { f: (x) => 0.5 * x * x, g: (x) => x, label: "convex (one minimum)", yr: 5 },
  nonconvex: { f: (x) => 0.12 * x ** 4 - 0.7 * x * x + 0.25 * x + 1.2, g: (x) => 0.48 * x ** 3 - 1.4 * x + 0.25, label: "non-convex (local + global minima)", yr: 3 },
};

export default function Optimizer({ focus = "gradient-descent" }: { focus?: string }) {
  const nonConvexFocus = ["non-convex-optimization", "local-minima", "global-minima", "saddle-points"].includes(focus);
  const [curve, setCurve] = useState<Curve>(nonConvexFocus ? "nonconvex" : "convex");
  const [lr, setLr] = useState(0.1);
  const [mom, setMom] = useState(0.0);
  const [sim, setSim] = useState({ x: 2.6, vel: 0, steps: 0, trail: [2.6] as number[] });
  const [run, setRun] = useState(false);
  const noise = ["stochastic-gradient-descent", "mini-batch-gradient-descent"].includes(focus);
  const C = CURVES[curve];
  const { x, steps } = sim;
  const diverged = Math.abs(x) > 6;

  function stepOnce(prev: typeof sim): typeof sim {
    if (Math.abs(prev.x) > 6) return prev;
    const gRaw = C.g(prev.x);
    const g = noise ? gRaw + (Math.random() - 0.5) * 1.2 : gRaw; // SGD-style noisy gradient
    const vel = mom * prev.vel - lr * g;
    const x = prev.x + vel;
    return { x, vel, steps: prev.steps + 1, trail: [...prev.trail.slice(-40), x] };
  }

  useEffect(() => {
    if (!run || diverged) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => setSim((s) => stepOnce(s)), reduce ? 220 : 90);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, lr, mom, curve, noise, diverged]);

  const yr = C.yr;
  const sx = (xx: number) => PADX + ((xx + XR) / (2 * XR)) * (W - 2 * PADX);
  const sy = (yy: number) => Hh - PADY - (yy / yr) * (Hh - 2 * PADY);
  const curvePts = Array.from({ length: 121 }, (_, i) => { const xx = -XR + (i / 120) * 2 * XR; return `${sx(xx).toFixed(1)},${sy(Math.min(yr, C.f(xx))).toFixed(1)}`; }).join(" ");

  function reset(nx = 2.6) { setSim({ x: nx, vel: 0, steps: 0, trail: [nx] }); setRun(false); }

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {(Object.keys(CURVES) as Curve[]).map((k) => (
          <button key={k} onClick={() => { setCurve(k); reset(k === "nonconvex" ? 2.6 : 2.6); }} className={`rounded-full px-3 py-1 text-xs font-medium ${curve === k ? "bg-accent text-[#0a0f14]" : "bg-surface-2 text-muted hover:text-foreground"}`}>{CURVES[k].label}</button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${Hh}`} className="w-full rounded-xl bg-surface-2" role="img" aria-label="Gradient descent on a loss curve">
        <polyline points={curvePts} fill="none" stroke="#7adcf2" strokeWidth={2.2} />
        {sim.trail.map((tx, i) => <circle key={i} cx={sx(tx)} cy={sy(Math.min(yr, C.f(tx)))} r={2} fill="#f3b562" opacity={0.25 + (i / sim.trail.length) * 0.5} />)}
        {!diverged && <circle cx={sx(x)} cy={sy(Math.min(yr, C.f(x)))} r={7} fill="var(--accent)" stroke="#0a0f14" strokeWidth={1.5} />}
        {diverged && <text x={W / 2} y={Hh / 2} textAnchor="middle" fill="#e87575" fontSize="13" fontWeight="700">diverged — lower the learning rate</text>}
      </svg>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-muted">learning rate <b className="text-foreground tabular-nums">{lr.toFixed(2)}</b>
          <input type="range" min={0.01} max={1.2} step={0.01} value={lr} onChange={(e) => setLr(+e.target.value)} className="w-full accent-[color:var(--accent)]" />
        </label>
        <label className="text-xs text-muted">momentum <b className="text-foreground tabular-nums">{mom.toFixed(2)}</b>
          <input type="range" min={0} max={0.95} step={0.05} value={mom} onChange={(e) => setMom(+e.target.value)} className="w-full accent-[color:var(--accent)]" />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <button onClick={() => setRun((r) => !r)} className="rounded-full bg-accent px-3 py-1.5 font-medium text-[#0a0f14]">{run ? "Pause" : "Run"}</button>
        <button onClick={() => setSim((s) => stepOnce(s))} className="rounded-full border border-border px-3 py-1.5 text-foreground hover:bg-surface-2">Step</button>
        <button onClick={() => reset()} className="rounded-full border border-border px-3 py-1.5 text-muted hover:text-foreground">Reset</button>
        <span className="ml-auto text-muted">step <b className="text-foreground tabular-nums">{steps}</b> · x <b className="text-foreground tabular-nums">{x.toFixed(2)}</b> · loss <b className="text-foreground tabular-nums">{C.f(x).toFixed(2)}</b></span>
      </div>
    </div>
  );
}
