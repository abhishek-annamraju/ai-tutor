"use client";

import { useMemo, useState } from "react";

/**
 * Interpretability playground — two real tools.
 *  • superposition: 6 features are packed into 3 neurons via a fixed dictionary W (columns = feature
 *    directions). Toggling features computes the real neuron activations a = Wf; a sparse-coding read-out
 *    Wᵀa recovers the active features — showing polysemantic neurons vs monosemantic features (the SAE idea).
 *  • steering: an activation is probed against concept directions (real dot products); adding a steering
 *    vector α·dir shifts the read-outs — activation steering / representation engineering, computed live.
 * `focus` selects the tool.
 */

const FEATURES = ["dog", "fur", "wheels", "metal", "sky", "water"];
const norm = (v: number[]) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
// dictionary: 6 feature directions in 3 neurons (6 > 3 ⇒ superposition)
const W = [norm([1, 0, 0]), norm([0, 1, 0]), norm([0, 0, 1]), norm([0.8, 0.8, 0]), norm([0, 0.8, 0.8]), norm([0.8, 0, 0.8])];
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);

function SuperpositionPanel() {
  const [active, setActive] = useState<boolean[]>([true, false, true, false, false, false]);
  const a = useMemo(() => {
    const acc = [0, 0, 0];
    FEATURES.forEach((_, f) => { if (active[f]) for (let n = 0; n < 3; n++) acc[n] += W[f][n]; });
    return acc;
  }, [active]);
  const recovered = useMemo(() => W.map((col) => dot(a, col)), [a]);
  const maxRec = Math.max(0.01, ...recovered.map(Math.abs));

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] text-muted">Toggle real features. The network stores all 6 in just 3 neurons (superposition); each neuron then responds to several features.</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {FEATURES.map((f, i) => (
          <button key={f} type="button" onClick={() => setActive((s) => s.map((v, j) => (j === i ? !v : v)))} className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${active[i] ? "bg-accent text-[#062430]" : "bg-surface-2 text-muted"}`}>{f}</button>
        ))}
      </div>
      <p className="mt-3 text-[11px] font-semibold text-muted">neuron activations a = W·f (3 neurons — polysemantic)</p>
      <div className="mt-1 flex gap-2">
        {a.map((v, n) => (
          <div key={n} className="flex-1">
            <div className="mb-0.5 text-[9px] text-muted">neuron {n}</div>
            <div className="h-3 overflow-hidden rounded bg-surface-2"><div className="h-full rounded" style={{ width: `${Math.min(1, Math.abs(v) / 2) * 100}%`, background: "#7adcf2" }} /></div>
            <div className="mt-0.5 font-mono text-[9px] text-foreground">{v.toFixed(2)}</div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] font-semibold text-muted">sparse-autoencoder read-out Wᵀa (recovers monosemantic features)</p>
      <div className="mt-1 space-y-1">
        {recovered.map((r, i) => (
          <div key={i} className="flex items-center gap-2 text-[11px]">
            <span className="w-14 shrink-0" style={{ color: active[i] ? "var(--foreground)" : "var(--muted)" }}>{FEATURES[i]}</span>
            <div className="h-2 flex-1 overflow-hidden rounded bg-surface-2"><div className="h-full rounded" style={{ width: `${Math.max(0, r) / maxRec * 100}%`, background: active[i] ? "#a6d98b" : "var(--border)" }} /></div>
            <span className="w-9 text-right font-mono text-foreground">{r.toFixed(2)}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">A single neuron lights up for many unrelated features (polysemantic), which is why reading neurons directly is hard. A sparse autoencoder learns the dictionary W and projects activations back onto <strong className="text-foreground">monosemantic</strong> features — the core tool of mechanistic interpretability. Note the small interference on inactive features from overlapping directions.</p>
    </div>
  );
}

const DIRS = FEATURES.map((_, i) => W[i]);
function SteeringPanel() {
  const [base] = useState([0.9, 0.3, 0.2]); // an activation
  const [concept, setConcept] = useState(4); // "sky"
  const [alpha, setAlpha] = useState(0);
  const steered = base.map((x, n) => x + alpha * DIRS[concept][n]);
  const readout = (v: number[]) => DIRS.map((d) => dot(v, d));
  const before = readout(base), after = readout(steered);
  const maxV = Math.max(0.01, ...before.map(Math.abs), ...after.map(Math.abs));

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] text-muted">Read concepts out of an activation by dot-product with each direction, then <em>steer</em>: add α·direction and watch the read-outs move.</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-muted">steer toward</span>
        {FEATURES.map((f, i) => (
          <button key={f} type="button" onClick={() => setConcept(i)} className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${i === concept ? "bg-accent text-[#062430]" : "bg-surface-2 text-muted"}`}>{f}</button>
        ))}
      </div>
      <label className="mt-2 flex items-center gap-2 text-xs text-muted">steering strength α
        <input type="range" min={-1.5} max={1.5} step={0.1} value={alpha} onChange={(e) => setAlpha(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-10 text-right font-mono text-foreground">{alpha.toFixed(1)}</span></label>
      <div className="mt-2 space-y-1">
        {FEATURES.map((f, i) => (
          <div key={f} className="flex items-center gap-2 text-[11px]">
            <span className="w-14 shrink-0" style={{ color: i === concept ? "var(--accent)" : "var(--muted)" }}>{f}</span>
            <div className="relative h-3 flex-1 overflow-hidden rounded bg-surface-2">
              <div className="absolute inset-y-0 left-0 rounded bg-border" style={{ width: `${Math.max(0, before[i]) / maxV * 100}%` }} />
              <div className="absolute inset-y-0 left-0 rounded" style={{ width: `${Math.max(0, after[i]) / maxV * 100}%`, background: "#a6d98b", opacity: 0.8 }} />
            </div>
            <span className="w-9 text-right font-mono text-foreground">{after[i].toFixed(2)}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">The faint bar is the original read-out; green is after steering. Adding a concept&apos;s direction to the activation raises that concept&apos;s read-out (and nudges correlated ones) — how activation steering and representation engineering edit model behavior without retraining.</p>
    </div>
  );
}

export default function SparseFeatures({ focus = "mechanistic" }: { focus?: string }) {
  if (focus === "activation-steering" || focus === "model-editing" || focus === "representation-engineering") return <SteeringPanel />;
  return <SuperpositionPanel />;
}
