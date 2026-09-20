"use client";

import { useState } from "react";

/**
 * Activation-functions playground — every curve is the real formula, sampled densely, with its true
 * derivative drawn alongside so saturation (flat gradient) and dead zones are visible. Softmax is a
 * separate real panel (normalized exponentials over adjustable logits). `focus` picks the function.
 */

type Fn = { f: (x: number, p: number) => number; label: string; param?: { label: string; min: number; max: number; step: number; def: number } };

const erf = (x: number) => {
  // Abramowitz–Stegun 7.1.26 approximation
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x >= 0 ? y : -y;
};
const sig = (x: number) => 1 / (1 + Math.exp(-x));

const FNS: Record<string, Fn> = {
  sigmoid: { f: (x) => sig(x), label: "σ(x) = 1 / (1 + e⁻ˣ)" },
  tanh: { f: (x) => Math.tanh(x), label: "tanh(x)" },
  relu: { f: (x) => Math.max(0, x), label: "ReLU(x) = max(0, x)" },
  "leaky-relu": { f: (x) => (x > 0 ? x : 0.1 * x), label: "Leaky ReLU (α = 0.1)" },
  prelu: { f: (x, a) => (x > 0 ? x : a * x), label: "PReLU (learnable α)", param: { label: "α", min: 0, max: 0.5, step: 0.05, def: 0.25 } },
  elu: { f: (x, a) => (x > 0 ? x : a * (Math.exp(x) - 1)), label: "ELU (α)", param: { label: "α", min: 0.2, max: 2, step: 0.1, def: 1 } },
  gelu: { f: (x) => 0.5 * x * (1 + erf(x / Math.SQRT2)), label: "GELU(x) = x·Φ(x)" },
  swish: { f: (x, b) => x * sig(b * x), label: "Swish(x) = x·σ(βx)", param: { label: "β", min: 0.2, max: 3, step: 0.1, def: 1 } },
  softplus: { f: (x) => Math.log(1 + Math.exp(x)), label: "Softplus(x) = ln(1 + eˣ)" },
};

const NOTE: Record<string, string> = {
  sigmoid: "Squashes to (0,1) but saturates at both ends — the derivative (dashed) vanishes for large |x|, causing vanishing gradients in deep nets.",
  tanh: "Zero-centered version of the sigmoid, range (−1,1). Still saturates, but its steeper gradient near 0 trains a little faster than sigmoid.",
  relu: "Cheap and non-saturating for x>0, so gradients flow. But for x<0 the derivative is exactly 0 — a neuron stuck there is a 'dead ReLU'.",
  "leaky-relu": "A small negative slope keeps the gradient alive for x<0, so neurons can recover instead of dying.",
  prelu: "Like Leaky ReLU, but α is learned per channel. Drag α: at 0 it's ReLU, at 1 it's the identity line.",
  elu: "Smooth for x<0 and saturates to −α, pushing mean activations toward zero — often trains faster than ReLU.",
  gelu: "Weights the input by the probability it's kept (Gaussian CDF). The smooth, slightly-negative dip is why transformers prefer it.",
  swish: "Self-gated: x times its own sigmoid. Non-monotonic dip below zero; β controls sharpness. β→∞ approaches ReLU.",
  softplus: "A smooth ReLU whose derivative is exactly the sigmoid — everywhere differentiable, never a hard zero.",
};

const W = 280, H = 190, PADX = 26, PADY = 16;
const XMIN = -6, XMAX = 6, YMIN = -2, YMAX = 4;
const px = (x: number) => PADX + ((x - XMIN) / (XMAX - XMIN)) * (W - 2 * PADX);
const py = (y: number) => H - PADY - ((y - YMIN) / (YMAX - YMIN)) * (H - 2 * PADY);

function Plot({ focus }: { focus: string }) {
  const fn = FNS[focus] ?? FNS.relu;
  const [p, setP] = useState(fn.param?.def ?? 0);
  const N = 160;
  const xs = Array.from({ length: N + 1 }, (_, i) => XMIN + (i / N) * (XMAX - XMIN));
  const fpath = xs.map((x, i) => `${i === 0 ? "M" : "L"}${px(x).toFixed(1)},${py(fn.f(x, p)).toFixed(1)}`).join(" ");
  const h = 1e-4;
  const dpath = xs
    .map((x, i) => {
      const d = (fn.f(x + h, p) - fn.f(x - h, p)) / (2 * h); // real numerical derivative
      return `${i === 0 ? "M" : "L"}${px(x).toFixed(1)},${py(Math.max(YMIN, Math.min(YMAX, d))).toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border border-border" role="img" aria-label={`Plot of ${fn.label} and its derivative`}>
        {/* axes */}
        <line x1={px(XMIN)} y1={py(0)} x2={px(XMAX)} y2={py(0)} stroke="var(--border)" strokeWidth={1} />
        <line x1={px(0)} y1={py(YMIN)} x2={px(0)} y2={py(YMAX)} stroke="var(--border)" strokeWidth={1} />
        <path d={dpath} fill="none" stroke="#f3b562" strokeWidth={1.6} strokeDasharray="4 3" opacity={0.9} />
        <path d={fpath} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
      </svg>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="font-mono text-foreground">{fn.label}</span>
        <span className="flex items-center gap-1 text-muted"><span className="inline-block h-0.5 w-4" style={{ background: "var(--accent)" }} /> f(x)</span>
        <span className="flex items-center gap-1 text-muted"><span className="inline-block h-0.5 w-4" style={{ background: "#f3b562" }} /> f′(x)</span>
      </div>
      {fn.param && (
        <label className="mt-3 flex items-center gap-2 text-xs text-muted">{fn.param.label}
          <input type="range" min={fn.param.min} max={fn.param.max} step={fn.param.step} value={p} onChange={(e) => setP(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
          <span className="w-8 text-right font-semibold text-foreground">{p.toFixed(2)}</span></label>
      )}
      <p className="mt-2 text-xs text-muted">{NOTE[focus] ?? NOTE.relu}</p>
    </div>
  );
}

function Softmax() {
  const [temp, setTemp] = useState(1);
  const logits = [2.0, 1.0, 0.4, -0.5, -1.2];
  const scaled = logits.map((l) => Math.exp(l / temp));
  const z = scaled.reduce((s, v) => s + v, 0);
  const probs = scaled.map((v) => v / z);
  const max = Math.max(...probs);
  const COL = ["#7adcf2", "#f3b562", "#a6d98b", "#c6a6f2", "#e8899b"];
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="space-y-2">
        {logits.map((l, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <span className="w-14 shrink-0 font-mono text-muted">z={l.toFixed(1)}</span>
            <div className="h-4 flex-1 overflow-hidden rounded bg-surface-2">
              <div className="h-full rounded" style={{ width: `${(probs[i] / max) * 100}%`, background: COL[i], opacity: 0.9 }} />
            </div>
            <span className="w-12 shrink-0 text-right font-semibold text-foreground">{(probs[i] * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
      <label className="mt-4 flex items-center gap-2 text-xs text-muted">temperature T
        <input type="range" min={0.2} max={3} step={0.1} value={temp} onChange={(e) => setTemp(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-8 text-right font-semibold text-foreground">{temp.toFixed(1)}</span></label>
      <p className="mt-2 text-xs text-muted">Softmax turns logits into a probability distribution: eᶻⁱ ÷ Σ eᶻ. They always sum to 100%. Low T sharpens toward the argmax; high T flattens toward uniform.</p>
    </div>
  );
}

export default function Activation({ focus = "relu" }: { focus?: string }) {
  if (focus === "softmax") return <Softmax />;
  return <Plot focus={focus} />;
}
