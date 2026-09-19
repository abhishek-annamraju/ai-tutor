"use client";

import { useState } from "react";

/**
 * Tree-based models playground — real computation on a fixed 2D, XOR-like dataset:
 * a greedy CART (Gini splits) whose depth you control and whose decision regions + train accuracy are
 * computed live; a bootstrap forest that votes for smoother regions; and AdaBoost stumps whose training
 * error you watch fall over rounds. `focus` picks the panel.
 */

type Pt = { x: number; y: number; c: 0 | 1 };
// XOR-ish pattern (needs depth ≥ 2), with two label-noise points to make pruning/overfit visible.
const PTS: Pt[] = [
  { x: 0.15, y: 0.2, c: 0 }, { x: 0.25, y: 0.35, c: 0 }, { x: 0.2, y: 0.1, c: 0 }, { x: 0.35, y: 0.28, c: 0 },
  { x: 0.7, y: 0.75, c: 0 }, { x: 0.82, y: 0.85, c: 0 }, { x: 0.9, y: 0.7, c: 0 }, { x: 0.75, y: 0.9, c: 0 },
  { x: 0.72, y: 0.2, c: 1 }, { x: 0.85, y: 0.3, c: 1 }, { x: 0.9, y: 0.15, c: 1 }, { x: 0.78, y: 0.35, c: 1 },
  { x: 0.18, y: 0.78, c: 1 }, { x: 0.3, y: 0.85, c: 1 }, { x: 0.12, y: 0.68, c: 1 }, { x: 0.28, y: 0.72, c: 1 },
  { x: 0.5, y: 0.55, c: 0 }, { x: 0.45, y: 0.15, c: 1 }, { x: 0.55, y: 0.85, c: 1 }, { x: 0.6, y: 0.45, c: 0 },
  { x: 0.4, y: 0.6, c: 1 }, { x: 0.62, y: 0.62, c: 0 },
];

const gini = (pts: Pt[]) => {
  if (!pts.length) return 0;
  const p = pts.filter((q) => q.c === 1).length / pts.length;
  return 1 - p * p - (1 - p) * (1 - p);
};
const majority = (pts: Pt[]): 0 | 1 => (pts.filter((q) => q.c === 1).length * 2 >= pts.length ? 1 : 0);

type Node = { leaf: true; c: 0 | 1 } | { leaf: false; axis: "x" | "y"; t: number; lo: Node; hi: Node };

function build(pts: Pt[], depth: number, maxDepth: number): Node {
  if (depth >= maxDepth || pts.length < 2 || gini(pts) === 0) return { leaf: true, c: majority(pts) };
  let best: { axis: "x" | "y"; t: number; score: number } | null = null;
  for (const axis of ["x", "y"] as const) {
    const vals = [...new Set(pts.map((q) => q[axis]))].sort((a, b) => a - b);
    for (let i = 0; i < vals.length - 1; i++) {
      const t = (vals[i] + vals[i + 1]) / 2;
      const lo = pts.filter((q) => q[axis] <= t);
      const hi = pts.filter((q) => q[axis] > t);
      if (!lo.length || !hi.length) continue;
      const score = (lo.length * gini(lo) + hi.length * gini(hi)) / pts.length;
      if (!best || score < best.score) best = { axis, t, score };
    }
  }
  if (!best) return { leaf: true, c: majority(pts) };
  return { leaf: false, axis: best.axis, t: best.t, lo: build(pts.filter((q) => q[best!.axis] <= best!.t), depth + 1, maxDepth), hi: build(pts.filter((q) => q[best!.axis] > best!.t), depth + 1, maxDepth) };
}
function predict(n: Node, p: { x: number; y: number }): 0 | 1 {
  return n.leaf ? n.c : predict(p[n.axis] <= n.t ? n.lo : n.hi, p);
}

const G = 16;
function Grid({ classify }: { classify: (x: number, y: number) => number }) {
  const cells = [];
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const c = classify((i + 0.5) / G, (j + 0.5) / G);
    cells.push(<rect key={`${i}-${j}`} x={(i / G) * 200} y={200 - ((j + 1) / G) * 200} width={200 / G} height={200 / G} fill={c === 1 ? "#7adcf2" : "#f3b562"} opacity={0.22} />);
  }
  return <>{cells}</>;
}
function Points() {
  return <>{PTS.map((p, i) => <circle key={i} cx={p.x * 200} cy={200 - p.y * 200} r={4} fill={p.c === 1 ? "#1c6f86" : "#b5701f"} stroke="#fff" strokeWidth={0.8} />)}</>;
}

function TreePanel({ focus }: { focus: string }) {
  const [depth, setDepth] = useState(2);
  const tree = build(PTS, 0, depth);
  const acc = PTS.filter((p) => predict(tree, p) === p.c).length / PTS.length;
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox="0 0 200 200" className="w-full max-w-[280px] rounded-lg border border-border">
        <Grid classify={(x, y) => predict(tree, { x, y })} />
        <Points />
      </svg>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">max depth
        <input type="range" min={1} max={7} value={depth} onChange={(e) => setDepth(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-4 text-right font-semibold text-foreground">{depth}</span></label>
      <p className="mt-1 text-sm">train accuracy = <b className="tabular-nums text-accent">{(acc * 100).toFixed(0)}%</b></p>
      <p className="mt-1 text-xs text-muted">
        {focus === "tree-pruning" ? "Deeper trees fit training perfectly (100%) with jagged regions — pruning trims depth to generalize." : "A tree carves axis-aligned rectangles; more depth = finer regions but higher overfit risk."}
      </p>
    </div>
  );
}

function seedRand(seed: number) { let s = seed; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; }

function ForestPanel() {
  const [B, setB] = useState(9);
  const rand = seedRand(7);
  const trees = Array.from({ length: B }, () => {
    const sample = Array.from({ length: PTS.length }, () => PTS[Math.floor(rand() * PTS.length)]);
    return build(sample, 0, 3);
  });
  const vote = (x: number, y: number) => (trees.filter((t) => predict(t, { x, y }) === 1).length * 2 >= trees.length ? 1 : 0);
  const acc = PTS.filter((p) => vote(p.x, p.y) === p.c).length / PTS.length;
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox="0 0 200 200" className="w-full max-w-[280px] rounded-lg border border-border">
        <Grid classify={vote} />
        <Points />
      </svg>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">trees
        <input type="range" min={1} max={25} value={B} onChange={(e) => setB(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-6 text-right font-semibold text-foreground">{B}</span></label>
      <p className="mt-1 text-sm">ensemble accuracy = <b className="tabular-nums text-accent">{(acc * 100).toFixed(0)}%</b></p>
      <p className="mt-1 text-xs text-muted">Each tree trains on a bootstrap sample; averaging their votes cancels individual overfitting into a smoother, sturdier boundary.</p>
    </div>
  );
}

type Stump = { axis: "x" | "y"; t: number; sign: 1 | -1; alpha: number };
function fitBoost(rounds: number): Stump[] {
  const w = PTS.map(() => 1 / PTS.length);
  const stumps: Stump[] = [];
  const y = PTS.map((p) => (p.c === 1 ? 1 : -1));
  for (let r = 0; r < rounds; r++) {
    let best: { axis: "x" | "y"; t: number; sign: 1 | -1; err: number } | null = null;
    for (const axis of ["x", "y"] as const) {
      const vals = [...new Set(PTS.map((p) => p[axis]))].sort((a, b) => a - b);
      for (let i = 0; i < vals.length - 1; i++) {
        const t = (vals[i] + vals[i + 1]) / 2;
        for (const sign of [1, -1] as const) {
          let err = 0;
          PTS.forEach((p, k) => { const pred = (p[axis] <= t ? -1 : 1) * sign; if (pred !== y[k]) err += w[k]; });
          if (!best || err < best.err) best = { axis, t, sign, err };
        }
      }
    }
    if (!best) break;
    const err = Math.min(Math.max(best.err, 1e-6), 1 - 1e-6);
    const alpha = 0.5 * Math.log((1 - err) / err);
    PTS.forEach((p, k) => { const pred = (p[best!.axis] <= best!.t ? -1 : 1) * best!.sign; w[k] *= Math.exp(-alpha * y[k] * pred); });
    const z = w.reduce((s, v) => s + v, 0); w.forEach((_, k) => (w[k] /= z));
    stumps.push({ axis: best.axis, t: best.t, sign: best.sign, alpha });
  }
  return stumps;
}
function BoostPanel() {
  const [rounds, setRounds] = useState(3);
  const stumps = fitBoost(rounds);
  const score = (x: number, y: number) => stumps.reduce((s, st) => { const v = st.axis === "x" ? x : y; return s + st.alpha * ((v <= st.t ? -1 : 1) * st.sign); }, 0);
  const cls = (x: number, y: number) => (score(x, y) >= 0 ? 1 : 0);
  const acc = PTS.filter((p) => cls(p.x, p.y) === p.c).length / PTS.length;
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox="0 0 200 200" className="w-full max-w-[280px] rounded-lg border border-border">
        <Grid classify={cls} />
        <Points />
      </svg>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">boosting rounds
        <input type="range" min={1} max={12} value={rounds} onChange={(e) => setRounds(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-5 text-right font-semibold text-foreground">{rounds}</span></label>
      <p className="mt-1 text-sm">train accuracy = <b className="tabular-nums text-accent">{(acc * 100).toFixed(0)}%</b></p>
      <p className="mt-1 text-xs text-muted">Each round adds a weak stump that focuses on the examples the previous ones got wrong — errors fall as rounds add up.</p>
    </div>
  );
}

const FOREST = ["random-forest", "extra-trees", "ensemble-stacking"];
const BOOST = ["adaboost", "gradient-boosting", "xgboost", "lightgbm", "catboost"];

export default function Trees({ focus = "tree" }: { focus?: string }) {
  if (FOREST.includes(focus)) return <ForestPanel />;
  if (BOOST.includes(focus)) return <BoostPanel />;
  return <TreePanel focus={focus} />;
}
