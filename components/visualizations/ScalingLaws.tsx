"use client";

import { useMemo, useState } from "react";

/**
 * Scaling-laws playground — a real Chinchilla-style loss model. L(N,D) = E + A/N^α + B/D^β, with the
 * compute constraint C ≈ 6·N·D. For a chosen compute budget, the loss is computed across parameter
 * counts (with D = C/6N), and the compute-optimal point (the minimum) is found numerically — showing
 * why there's a best split of compute between model size and data. `focus` shifts the framing.
 */

// Chinchilla (Hoffmann et al.) fitted constants
const E = 1.69, A = 406.4, B = 410.7, ALPHA = 0.34, BETA = 0.28;
const loss = (N: number, D: number) => E + A / N ** ALPHA + B / D ** BETA;

export default function ScalingLaws({ focus = "scaling" }: { focus?: string }) {
  const [logC, setLogC] = useState(21); // log10 FLOPs
  const [logN, setLogN] = useState(9.3); // "your" model size (log10 params)
  const C = 10 ** logC;

  const { curve, opt } = useMemo(() => {
    const curve: { n: number; l: number }[] = [];
    let opt = { n: 0, d: 0, l: Infinity };
    for (let e = 7; e <= 12; e += 0.1) {
      const N = 10 ** e; const D = C / (6 * N);
      if (D < 1) continue;
      const l = loss(N, D);
      curve.push({ n: e, l });
      if (l < opt.l) opt = { n: N, d: D, l };
    }
    return { curve, opt };
  }, [C]);

  const yourN = 10 ** logN, yourD = C / (6 * yourN), yourL = loss(yourN, yourD);
  const W = 300, H = 150, pad = 30;
  const ls = curve.map((c) => c.l);
  const lmin = Math.min(...ls), lmax = Math.max(...ls);
  const x = (e: number) => pad + (e - 7) / 5 * (W - pad - 8);
  const y = (l: number) => H - pad - (l - lmin) / (lmax - lmin || 1) * (H - pad - 10);
  const fmt = (v: number) => v >= 1e9 ? `${(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `${(v / 1e6).toFixed(0)}M` : v.toExponential(1);

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] text-muted">L(N,D) = {E} + {A}/N^{ALPHA} + {B}/D^{BETA}, with compute C ≈ 6·N·D fixed. Where should the compute go — bigger model or more data?</p>
      <label className="mt-2 flex items-center gap-2 text-xs text-muted">compute budget C
        <input type="range" min={18} max={24} step={0.5} value={logC} onChange={(e) => setLogC(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-16 text-right font-mono text-foreground">1e{logC}</span></label>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full" role="img" aria-label="loss versus model size at fixed compute">
        <line x1={pad} y1={H - pad} x2={W - 8} y2={H - pad} stroke="var(--border)" />
        <line x1={pad} y1={8} x2={pad} y2={H - pad} stroke="var(--border)" />
        <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={curve.map((c) => `${x(c.n)},${y(c.l)}`).join(" ")} />
        {/* optimal */}
        <line x1={x(Math.log10(opt.n))} y1={8} x2={x(Math.log10(opt.n))} y2={H - pad} stroke="#a6d98b" strokeWidth="1" strokeDasharray="3 2" />
        <circle cx={x(Math.log10(opt.n))} cy={y(opt.l)} r="3.5" fill="#a6d98b" />
        {/* your choice */}
        <circle cx={x(logN)} cy={y(yourL)} r="3.5" fill="var(--accent)" stroke="#062430" />
        <text x={W / 2} y={H - 2} fontSize="8" fill="var(--muted)" textAnchor="middle">model size N (log₁₀ params)</text>
        <text x={10} y={H / 2} fontSize="8" fill="var(--muted)" transform={`rotate(-90 10 ${H / 2})`} textAnchor="middle">loss</text>
      </svg>

      <label className="mt-1 flex items-center gap-2 text-xs text-muted">your model size N
        <input type="range" min={7} max={12} step={0.1} value={logN} onChange={(e) => setLogN(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-14 text-right font-mono text-foreground">{fmt(yourN)}</span></label>

      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-[#a6d98b]/40 p-2"><p className="font-semibold text-[#4c9a2a]">compute-optimal</p><p className="font-mono text-[11px] text-muted">N {fmt(opt.n)} · D {fmt(opt.d)} tok</p><p className="font-mono text-[11px] text-muted">loss {opt.l.toFixed(3)} · {(opt.d / opt.n).toFixed(0)} tok/param</p></div>
        <div className="rounded-lg border border-border p-2"><p className="font-semibold text-foreground">your choice</p><p className="font-mono text-[11px] text-muted">N {fmt(yourN)} · D {fmt(yourD)} tok</p><p className="font-mono text-[11px]" style={{ color: yourL - opt.l < 0.005 ? "#4c9a2a" : "#c9812f" }}>loss {yourL.toFixed(3)} (+{(yourL - opt.l).toFixed(3)})</p></div>
      </div>
      <p className="mt-2 text-xs text-muted">At a fixed compute budget, making the model bigger means training on less data (and vice-versa) — so loss has a <strong className="text-foreground">minimum</strong>. Chinchilla&apos;s finding: most large models were oversized and under-trained; the optimum scales N and D together (~20 tokens/param). Move your slider off the green line and loss rises.</p>
    </div>
  );
}
