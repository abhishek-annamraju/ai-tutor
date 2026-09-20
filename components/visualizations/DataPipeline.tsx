"use client";

import { useState } from "react";

/**
 * Training-pipelines playground — a real data funnel. A fixed mini-corpus flows through cleaning,
 * near-duplicate removal (genuine Jaccard similarity on word shingles), and quality filtering, with
 * live counts at each stage. A second panel shows how normalized data-mixture weights set the sampled
 * blend. `focus` selects the panel.
 */

const CORPUS = [
  "the transformer model learns attention",
  "the transformer model learns attention patterns",
  "gradient descent minimizes the loss function",
  "gradient descent minimizes loss functions well",
  "neural networks stack layers of neurons",
  "cats are small furry domestic animals",
  "the transformer model learns attention",
  "BUY NOW CLICK HERE LIMITED OFFER",
  "asdf asdf asdf asdf asdf",
  "backpropagation computes gradients via the chain rule",
  "",
  "convolution slides a kernel across an image",
  "convolution slides kernels across the image",
  "reinforcement learning maximizes cumulative reward",
];

const words = (s: string) => s.toLowerCase().split(/\s+/).filter(Boolean);
const isJunk = (s: string) => {
  const w = words(s);
  if (w.length < 3) return true;
  if (/buy now|click here|limited offer/i.test(s)) return true;
  if (new Set(w).size / w.length < 0.5) return true; // mostly-repeated tokens
  return false;
};
function jaccard(a: string, b: string) {
  const A = new Set(words(a)), B = new Set(words(b));
  const inter = [...A].filter((x) => B.has(x)).length;
  const uni = new Set([...A, ...B]).size || 1;
  return inter / uni;
}

function Funnel() {
  const [thresh, setThresh] = useState(0.6);
  const raw = CORPUS;
  const cleaned = raw.filter((d) => !isJunk(d));
  const kept: string[] = [];
  for (const d of cleaned) {
    if (!kept.some((k) => jaccard(d, k) >= thresh)) kept.push(d);
  }
  const tokens = kept.reduce((s, d) => s + words(d).length, 0);
  const stages = [
    { label: "raw documents", n: raw.length, note: "everything scraped" },
    { label: "after cleaning", n: cleaned.length, note: "junk / too-short / spam removed" },
    { label: "after dedup", n: kept.length, note: `near-duplicates (Jaccard ≥ ${thresh.toFixed(2)}) dropped` },
  ];
  const max = raw.length;
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="space-y-2">
        {stages.map((s) => (
          <div key={s.label}>
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-foreground">{s.label}</span>
              <span className="font-semibold text-accent">{s.n} docs</span>
            </div>
            <div className="mt-1 h-5 overflow-hidden rounded bg-surface-2">
              <div className="grid h-full place-items-start rounded pl-2 text-[10px] text-[#062430]" style={{ width: `${(s.n / max) * 100}%`, background: "var(--accent)" }} />
            </div>
            <p className="mt-0.5 text-[10px] text-muted">{s.note}</p>
          </div>
        ))}
      </div>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">dedup similarity threshold
        <input type="range" min={0.3} max={0.9} step={0.05} value={thresh} onChange={(e) => setThresh(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-9 text-right font-semibold text-foreground">{thresh.toFixed(2)}</span></label>
      <p className="mt-2 text-sm">Final training tokens ≈ <b className="text-accent">{tokens}</b> from {raw.length} raw docs.</p>
      <p className="mt-1 text-xs text-muted">A lower threshold removes more near-duplicates (aggressive), a higher one keeps more. Deduplication is one of the highest-leverage steps in LLM pretraining — repeated data wastes compute and hurts generalization.</p>
    </div>
  );
}

const DOMAINS = [
  { name: "Web", color: "#7adcf2", def: 60 },
  { name: "Code", color: "#a6d98b", def: 20 },
  { name: "Books", color: "#f3b562", def: 15 },
  { name: "Math", color: "#c6a6f2", def: 5 },
];

function Mixture() {
  const [w, setW] = useState(DOMAINS.map((d) => d.def));
  const total = w.reduce((s, v) => s + v, 0) || 1;
  const norm = w.map((v) => (v / total) * 100);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-sm text-foreground">A pretraining corpus is a <b>mixture</b> of domains. The raw weights are normalized into sampling proportions.</p>
      <div className="mt-3 flex h-6 overflow-hidden rounded-full border border-border">
        {DOMAINS.map((d, i) => (
          <div key={d.name} className="h-full" style={{ width: `${norm[i]}%`, background: d.color }} title={`${d.name} ${norm[i].toFixed(0)}%`} />
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {DOMAINS.map((d, i) => (
          <label key={d.name} className="flex items-center gap-2 text-xs text-muted">
            <span className="inline-block size-3 rounded-sm" style={{ background: d.color }} />
            <span className="w-12">{d.name}</span>
            <input type="range" min={0} max={100} value={w[i]} onChange={(e) => setW((prev) => prev.map((p, j) => (j === i ? +e.target.value : p)))} className="flex-1 accent-[color:var(--accent)]" />
            <span className="w-12 text-right font-semibold text-foreground">{norm[i].toFixed(0)}%</span>
          </label>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Weights need not sum to 100 — they&apos;re normalized into the actual sampling mix. Upweighting code/math measurably shifts model skills; getting the mixture right is a core pretraining decision.</p>
    </div>
  );
}

export default function DataPipeline({ focus = "data-cleaning" }: { focus?: string }) {
  if (focus === "data-mixtures") return <Mixture />;
  return <Funnel />;
}
