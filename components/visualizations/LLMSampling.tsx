"use client";

import { useState } from "react";

/**
 * LLM-foundations playground — real next-token computation. A fixed set of candidate logits is turned
 * into a probability distribution by a genuine temperature softmax, then truncated by top-k / top-p and
 * renormalized — exactly how decoding works. A second panel plots the real scaling-law power curve.
 * `focus` selects the panel.
 */

const PROMPT = "The cat sat on the ___";
const CANDS: { w: string; z: number }[] = [
  { w: "mat", z: 3.2 }, { w: "floor", z: 2.1 }, { w: "rug", z: 1.8 }, { w: "sofa", z: 1.5 },
  { w: "roof", z: 0.4 }, { w: "moon", z: -0.5 }, { w: "keyboard", z: -1.2 }, { w: "idea", z: -2.0 },
];

function Sampler() {
  const [temp, setTemp] = useState(1);
  const [topK, setTopK] = useState(8);
  const [topP, setTopP] = useState(1);

  // real temperature softmax
  const scaled = CANDS.map((c) => c.z / temp);
  const m = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - m));
  const z = exps.reduce((a, b) => a + b, 0);
  let probs = CANDS.map((c, i) => ({ ...c, p: exps[i] / z }));
  probs.sort((a, b) => b.p - a.p);

  // top-k then top-p (nucleus) truncation over the sorted distribution
  const keep = new Set<string>();
  let cum = 0;
  probs.forEach((c, i) => {
    if (i < topK && cum < topP) { keep.add(c.w); cum += c.p; }
  });
  const kept = probs.filter((c) => keep.has(c.w));
  const keptZ = kept.reduce((s, c) => s + c.p, 0) || 1;
  probs = probs.map((c) => ({ ...c, p: keep.has(c.w) ? c.p / keptZ : 0 }));

  const max = Math.max(...probs.map((c) => c.p), 0.001);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="font-mono text-xs text-muted">{PROMPT}</p>
      <div className="mt-3 space-y-1.5">
        {probs.map((c) => (
          <div key={c.w} className="flex items-center gap-2 text-xs">
            <span className={`w-16 shrink-0 font-mono ${c.p > 0 ? "text-foreground" : "text-muted line-through"}`}>{c.w}</span>
            <div className="h-4 flex-1 overflow-hidden rounded bg-surface-2">
              <div className="h-full rounded" style={{ width: `${(c.p / max) * 100}%`, background: c.p > 0 ? "var(--accent)" : "transparent" }} />
            </div>
            <span className="w-12 text-right font-mono text-foreground">{(c.p * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <label className="flex items-center gap-2 text-[11px] text-muted">temp
          <input type="range" min={0.1} max={2} step={0.1} value={temp} onChange={(e) => setTemp(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-7 text-right font-semibold text-foreground">{temp.toFixed(1)}</span></label>
        <label className="flex items-center gap-2 text-[11px] text-muted">top-k
          <input type="range" min={1} max={8} value={topK} onChange={(e) => setTopK(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-4 text-right font-semibold text-foreground">{topK}</span></label>
        <label className="flex items-center gap-2 text-[11px] text-muted">top-p
          <input type="range" min={0.1} max={1} step={0.05} value={topP} onChange={(e) => setTopP(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-8 text-right font-semibold text-foreground">{topP.toFixed(2)}</span></label>
      </div>
      <p className="mt-2 text-xs text-muted">
        Low temperature sharpens toward &ldquo;mat&rdquo; (greedy, repetitive); high temperature flattens (creative, risky). top-k keeps the k best tokens; top-p keeps the smallest set covering p of the mass — everything else is set to 0 and the rest renormalized. This is exactly how sampling controls generation.
      </p>
    </div>
  );
}

function Scaling() {
  const [logC, setLogC] = useState(3); // log10 compute
  // real power law: loss = a·C^-b + irreducible
  const a = 8, b = 0.08, floorLoss = 1.6;
  const loss = (lc: number) => floorLoss + a * Math.pow(10, -b * lc);
  const W = 260, H = 150, PADX = 30, PADY = 16;
  const xs = Array.from({ length: 61 }, (_, i) => i / 10); // logC 0..6
  const ys = xs.map(loss);
  const ymin = Math.min(...ys), ymax = Math.max(...ys);
  const px = (lc: number) => PADX + (lc / 6) * (W - 2 * PADX);
  const py = (l: number) => H - PADY - ((l - ymin) / (ymax - ymin)) * (H - 2 * PADY);
  const path = xs.map((lc, i) => `${i === 0 ? "M" : "L"}${px(lc).toFixed(1)},${py(ys[i]).toFixed(1)}`).join(" ");
  const emergent = logC >= 4;
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border border-border">
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2} />
        <line x1={px(logC)} y1={PADY} x2={px(logC)} y2={H - PADY} stroke="var(--border)" strokeDasharray="3 3" />
        <circle cx={px(logC)} cy={py(loss(logC))} r={4} fill="#f3b562" />
        <text x={PADX} y={11} fontSize={8} fill="var(--muted)">loss</text>
        <text x={W - PADX} y={H - 4} fontSize={8} fill="var(--muted)" textAnchor="end">log₁₀ compute →</text>
      </svg>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">compute (log₁₀)
        <input type="range" min={0} max={6} step={0.1} value={logC} onChange={(e) => setLogC(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-8 text-right font-semibold text-foreground">{logC.toFixed(1)}</span></label>
      <p className="mt-2 text-sm">loss ≈ {loss(logC).toFixed(2)} {emergent && <span className="ml-2 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent">emergent abilities appear</span>}</p>
      <p className="mt-1 text-xs text-muted">Scaling laws say test loss falls as a smooth power law in compute (loss = a·C⁻ᵇ + floor) — predictable over many orders of magnitude. Yet specific capabilities can appear <i>suddenly</i> past a scale threshold: emergence.</p>
    </div>
  );
}

export default function LLMSampling({ focus = "next-token-prediction" }: { focus?: string }) {
  if (focus === "scaling-laws" || focus === "emergent-abilities") return <Scaling />;
  return <Sampler />;
}
