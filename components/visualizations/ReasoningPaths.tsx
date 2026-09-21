"use client";

import { useMemo, useState } from "react";

/**
 * Reasoning playground — real computation, three lenses on why extra "thinking" helps.
 *  • vote:  sample N independent chains for a problem (seeded PRNG), tally answers, take the majority
 *           (self-consistency). One chain (CoT) can be wrong; the mode of many is usually right.
 *  • curve: Monte-Carlo accuracy of majority-vote as N grows — rises when per-chain p > 0.5, falls below.
 *  • tree:  a real depth-limited search (Tree of Thoughts): score every partial thought, keep a beam,
 *           and pick the best leaf.
 * `focus` picks the lens.
 */

// deterministic PRNG so the "samples" are real and reproducible
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A word problem: "A 45 L tank drains 3 L/min. Minutes to empty?" → 15.
const ANSWERS = [15, 12, 18, 135];
const CORRECT = 0;
// sample one chain's answer: correct with prob p, else a random distractor
function sampleAnswer(rng: () => number, p: number): number {
  if (rng() < p) return CORRECT;
  const others = [1, 2, 3];
  return others[Math.floor(rng() * others.length)];
}

function VotePanel({ single }: { single: boolean }) {
  const [n, setN] = useState(single ? 1 : 7);
  const [p, setP] = useState(0.45);
  const [seed, setSeed] = useState(7);
  const { votes, tally, winner } = useMemo(() => {
    const rng = mulberry32(seed);
    const votes: number[] = [];
    const tally = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) { const a = sampleAnswer(rng, p); votes.push(a); tally[a]++; }
    let winner = 0;
    for (let i = 1; i < 4; i++) if (tally[i] > tally[winner]) winner = i;
    return { votes, tally, winner };
  }, [n, p, seed]);
  const correct = winner === CORRECT;

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-xs text-muted">Problem: <span className="text-foreground">a 45 L tank drains 3 L/min — minutes to empty?</span> (answer <span className="font-mono text-[#4c9a2a]">15</span>)</p>
      {!single && (
        <label className="mt-3 flex items-center gap-2 text-xs text-muted">chains sampled (N)
          <input type="range" min={1} max={15} value={n} onChange={(e) => setN(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-5 text-right font-semibold text-foreground">{n}</span></label>
      )}
      <label className="mt-2 flex items-center gap-2 text-xs text-muted">per-chain accuracy (p)
        <input type="range" min={0.1} max={0.9} step={0.05} value={p} onChange={(e) => setP(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-8 text-right font-semibold text-foreground">{p.toFixed(2)}</span></label>

      <p className="mt-3 text-[11px] font-semibold text-muted">sampled chains</p>
      <div className="mt-1 flex flex-wrap gap-1">
        {votes.map((v, i) => (
          <span key={i} className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${v === CORRECT ? "bg-[color-mix(in_srgb,#a6d98b_35%,var(--surface-2))] text-foreground" : "bg-surface-2 text-muted"}`}>{ANSWERS[v]}</span>
        ))}
      </div>

      <p className="mt-3 text-[11px] font-semibold text-muted">vote tally</p>
      <div className="mt-1 space-y-1">
        {ANSWERS.map((a, i) => (
          <div key={a} className="flex items-center gap-2 text-xs">
            <span className={`w-8 text-right font-mono ${i === CORRECT ? "text-[#4c9a2a]" : "text-muted"}`}>{a}</span>
            <div className="h-3 flex-1 overflow-hidden rounded bg-surface-2"><div className="h-full rounded" style={{ width: `${(tally[i] / Math.max(1, n)) * 100}%`, background: i === winner ? "var(--accent)" : "var(--border)" }} /></div>
            <span className="w-6 text-right font-mono text-foreground">{tally[i]}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between rounded-lg border border-accent/30 bg-accent/5 p-2 text-xs">
        <span className="text-muted">majority answer → <span className="font-mono font-semibold text-foreground">{ANSWERS[winner]}</span> {correct ? <span className="text-[#4c9a2a]">✓</span> : <span className="text-danger">✗</span>}</span>
        <button type="button" onClick={() => setSeed((s) => s + 1)} className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted hover:text-foreground">resample</button>
      </div>
      <p className="mt-2 text-xs text-muted">{single ? "A single chain of thought is one noisy sample — it can land on the wrong answer." : "Self-consistency samples many chains and keeps the mode. Even when each chain is only ~45% right, the majority of many is usually correct — that's why sampling more reasoning helps."}</p>
    </div>
  );
}

function CurvePanel() {
  const [p, setP] = useState(0.45);
  const data = useMemo(() => {
    const trials = 600;
    const pts: { n: number; acc: number }[] = [];
    for (const n of [1, 3, 5, 7, 9, 11, 15, 21, 31]) {
      let wins = 0;
      for (let t = 0; t < trials; t++) {
        const rng = mulberry32(t * 131 + n * 7 + 1);
        const tally = [0, 0, 0, 0];
        for (let i = 0; i < n; i++) tally[sampleAnswer(rng, p)]++;
        let w = 0; for (let i = 1; i < 4; i++) if (tally[i] > tally[w]) w = i;
        if (w === CORRECT) wins++;
      }
      pts.push({ n, acc: wins / trials });
    }
    return pts;
  }, [p]);
  const W = 260, H = 130, pad = 26;
  const x = (n: number) => pad + (Math.log2(n) / Math.log2(31)) * (W - pad - 6);
  const y = (a: number) => H - pad - a * (H - pad - 6);

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <label className="flex items-center gap-2 text-xs text-muted">per-chain accuracy (p)
        <input type="range" min={0.1} max={0.9} step={0.05} value={p} onChange={(e) => setP(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-8 text-right font-semibold text-foreground">{p.toFixed(2)}</span></label>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label="majority-vote accuracy versus number of chains">
        <line x1={pad} y1={y(0.5)} x2={W - 6} y2={y(0.5)} stroke="var(--border)" strokeDasharray="3 3" />
        <text x={pad} y={y(0.5) - 3} fontSize="8" fill="var(--muted)">0.5</text>
        <line x1={pad} y1={H - pad} x2={W - 6} y2={H - pad} stroke="var(--border)" />
        <line x1={pad} y1={6} x2={pad} y2={H - pad} stroke="var(--border)" />
        <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={data.map((d) => `${x(d.n)},${y(d.acc)}`).join(" ")} />
        {data.map((d) => (
          <g key={d.n}>
            <circle cx={x(d.n)} cy={y(d.acc)} r="2.5" fill="var(--accent)" />
            <text x={x(d.n)} y={H - pad + 10} fontSize="8" fill="var(--muted)" textAnchor="middle">{d.n}</text>
          </g>
        ))}
        <text x={W / 2} y={H - 2} fontSize="8" fill="var(--muted)" textAnchor="middle">chains sampled (N, log scale)</text>
      </svg>
      <p className="mt-1 text-xs text-muted">Spending more test-time compute — sampling more chains and voting — pushes accuracy up when each chain beats chance (p &gt; 0.5), and <em>down</em> when it doesn&apos;t. More thinking only helps a reasoner that&apos;s better than a coin flip.</p>
    </div>
  );
}

// Tree of Thoughts: reach a target by chaining ops; score = closeness; keep a beam.
const OPS: { label: string; f: (v: number) => number }[] = [
  { label: "+3", f: (v) => v + 3 }, { label: "×2", f: (v) => v * 2 }, { label: "-1", f: (v) => v - 1 },
];
const START_VAL = 2, TARGET = 13, DEPTH = 3, BEAM = 2;

function TreePanel() {
  const { levels } = useMemo(() => {
    type Node = { id: string; val: number; label: string; depth: number; parent: string | null; kept: boolean; score: number };
    const score = (v: number) => -Math.abs(v - TARGET);
    const levels: Node[][] = [[{ id: "r", val: START_VAL, label: `${START_VAL}`, depth: 0, parent: null, kept: true, score: score(START_VAL) }]];
    for (let d = 1; d <= DEPTH; d++) {
      const parents = levels[d - 1].filter((n) => n.kept);
      const nodes: Node[] = [];
      for (const par of parents) for (const op of OPS) {
        const v = op.f(par.val);
        nodes.push({ id: `${par.id}-${op.label}`, val: v, label: op.label, depth: d, parent: par.id, kept: false, score: score(v) });
      }
      // beam: keep top-BEAM by score
      [...nodes].sort((a, b) => b.score - a.score).slice(0, BEAM).forEach((n) => (n.kept = true));
      levels.push(nodes);
    }
    return { levels };
  }, []);
  const best = levels[DEPTH].filter((n) => n.kept).sort((a, b) => b.score - a.score)[0];

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-xs text-muted">Goal: reach <span className="font-mono text-foreground">{TARGET}</span> from <span className="font-mono text-foreground">{START_VAL}</span> using {OPS.map((o) => o.label).join(" / ")}. Each thought is scored by closeness; a beam of {BEAM} survives each level.</p>
      <div className="mt-3 space-y-3">
        {levels.map((lvl, d) => (
          <div key={d}>
            <p className="mb-1 text-[10px] uppercase tracking-wide text-muted">depth {d}</p>
            <div className="flex flex-wrap gap-1.5">
              {lvl.map((n) => {
                const isBest = best && n.id === best.id;
                return (
                  <span key={n.id} className="rounded-lg border px-2 py-1 font-mono text-[11px]" style={{ borderColor: isBest ? "#a6d98b" : n.kept ? "var(--accent)" : "var(--border)", background: n.kept ? "color-mix(in srgb, var(--accent) 10%, var(--surface))" : "var(--surface)", color: n.kept ? "var(--foreground)" : "var(--muted)" }}>
                    {d > 0 && <span className="text-muted">{n.label}→</span>}{n.val}
                    <sub className="ml-0.5 text-[8px] text-muted">{n.score}</sub>
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">Tree of Thoughts explores several next-steps, <strong className="text-foreground">scores</strong> them, and keeps only the most promising branches (the beam) instead of committing to one chain. Best leaf reached: <span className="font-mono text-[#4c9a2a]">{best?.val}</span>.</p>
    </div>
  );
}

export default function ReasoningPaths({ focus = "self-consistency" }: { focus?: string }) {
  if (focus === "test-time-compute") return <CurvePanel />;
  if (focus === "tree-of-thoughts" || focus === "graph-of-thoughts") return <TreePanel />;
  if (focus === "chain-of-thought") return <VotePanel single />;
  return <VotePanel single={false} />;
}
