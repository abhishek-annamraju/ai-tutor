"use client";

import { useEffect, useMemo, useState } from "react";

/**
 * Agent-foundations playground — a real agent stepping the perceive → decide → act → observe loop
 * through a grid world. Three policies are genuinely computed: a **reactive** greedy walker (moves to
 * the neighbour that most reduces Manhattan distance; can trap itself in a local minimum), a
 * **deliberative** planner (real BFS shortest path), and a **hybrid** (reacts greedily, replans with
 * BFS when it would otherwise get stuck). `focus` shifts the emphasis.
 */

// S = start, G = goal, # = wall. Greedy dives toward the goal and traps itself; BFS routes around.
const GRID = [
  "S.....",
  ".####.",
  "...#G.",
  ".#.##.",
  ".#....",
  "......",
];
const R = GRID.length;
const C = GRID[0].length;
type Cell = [number, number];
const walls = new Set<string>();
let START: Cell = [0, 0];
let GOAL: Cell = [0, 0];
for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
  const ch = GRID[r][c];
  if (ch === "#") walls.add(`${r},${c}`);
  if (ch === "S") START = [r, c];
  if (ch === "G") GOAL = [r, c];
}
const key = (r: number, c: number) => `${r},${c}`;
const inb = (r: number, c: number) => r >= 0 && r < R && c >= 0 && c < C;
const free = (r: number, c: number) => inb(r, c) && !walls.has(key(r, c));
const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const manh = (a: Cell, b: Cell) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);

function bfs(from: Cell, to: Cell): Cell[] | null {
  const prev = new Map<string, string | null>();
  prev.set(key(...from), null);
  const q: Cell[] = [from];
  while (q.length) {
    const cur = q.shift()!;
    if (cur[0] === to[0] && cur[1] === to[1]) break;
    for (const [dr, dc] of DIRS) {
      const nr = cur[0] + dr, nc = cur[1] + dc;
      if (free(nr, nc) && !prev.has(key(nr, nc))) { prev.set(key(nr, nc), key(cur[0], cur[1])); q.push([nr, nc]); }
    }
  }
  if (!prev.has(key(...to))) return null;
  const path: Cell[] = [];
  let cur: string | null = key(...to);
  while (cur) { const [r, c] = cur.split(",").map(Number); path.push([r, c]); cur = prev.get(cur) ?? null; }
  return path.reverse();
}

/** Greedy step: nearest-to-goal unvisited free neighbour, else null (stuck). */
function greedyStep(cur: Cell, visited: Set<string>): Cell | null {
  let best: Cell | null = null, bd = Infinity;
  for (const [dr, dc] of DIRS) {
    const nr = cur[0] + dr, nc = cur[1] + dc;
    if (free(nr, nc) && !visited.has(key(nr, nc))) { const d = manh([nr, nc], GOAL); if (d < bd) { bd = d; best = [nr, nc]; } }
  }
  return best;
}

type Run = { path: Cell[]; reached: boolean; decisions: number; replans: number };

function reactiveRun(): Run {
  const visited = new Set([key(...START)]);
  const path: Cell[] = [START];
  let cur = START, decisions = 0;
  for (let i = 0; i < 60; i++) {
    if (cur[0] === GOAL[0] && cur[1] === GOAL[1]) return { path, reached: true, decisions, replans: 0 };
    decisions++;
    const nxt = greedyStep(cur, visited);
    if (!nxt) return { path, reached: false, decisions, replans: 0 }; // stuck in a local minimum
    visited.add(key(...nxt)); path.push(nxt); cur = nxt;
  }
  return { path, reached: false, decisions, replans: 0 };
}

function deliberativeRun(): Run {
  const path = bfs(START, GOAL) ?? [START];
  return { path, reached: path[path.length - 1][0] === GOAL[0] && path[path.length - 1][1] === GOAL[1], decisions: 1, replans: 0 };
}

function hybridRun(): Run {
  const visited = new Set([key(...START)]);
  const path: Cell[] = [START];
  let cur = START, decisions = 0, replans = 0;
  for (let i = 0; i < 60; i++) {
    if (cur[0] === GOAL[0] && cur[1] === GOAL[1]) return { path, reached: true, decisions, replans };
    decisions++;
    const nxt = greedyStep(cur, visited);
    if (nxt) { visited.add(key(...nxt)); path.push(nxt); cur = nxt; continue; }
    // reactive step failed → deliberate: replan a full route from here
    replans++;
    const plan = bfs(cur, GOAL);
    if (!plan) return { path, reached: false, decisions, replans };
    for (let j = 1; j < plan.length; j++) { visited.add(key(...plan[j])); path.push(plan[j]); }
    cur = plan[plan.length - 1];
  }
  return { path, reached: false, decisions, replans };
}

const POLICIES = {
  reactive: { label: "Reactive", run: reactiveRun, blurb: "Greedy — always steps toward the goal. Fast, but no lookahead, so a wall pocket traps it." },
  deliberative: { label: "Deliberative", run: deliberativeRun, blurb: "Plans the whole route first with BFS. Optimal path, but must model the world before acting." },
  hybrid: { label: "Hybrid", run: hybridRun, blurb: "Reacts step-by-step, and only stops to replan when the reactive move would get it stuck." },
} as const;
type PolicyKey = keyof typeof POLICIES;

const LOOP = ["perceive", "decide", "act", "observe"] as const;

export default function AgentLoop({ focus = "agent-loop" }: { focus?: string }) {
  const initial: PolicyKey = focus === "reactive" ? "reactive" : focus === "deliberative" ? "deliberative" : focus === "hybrid" ? "hybrid" : "reactive";
  const [policy, setPolicy] = useState<PolicyKey>(initial);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const run = useMemo(() => POLICIES[policy].run(), [policy]);
  const maxStep = run.path.length - 1;

  const selectPolicy = (p: PolicyKey) => { setPolicy(p); setStep(0); setPlaying(false); };
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setStep((s) => (s >= maxStep ? s : s + 1)), 320);
    return () => clearInterval(id);
  }, [playing, maxStep]);

  const pos = run.path[step];
  const visitedNow = new Set(run.path.slice(0, step + 1).map((p) => key(...p)));
  const done = step >= maxStep;
  const phase = LOOP[step % LOOP.length];

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex flex-wrap gap-1">
        {(Object.keys(POLICIES) as PolicyKey[]).map((p) => (
          <button key={p} type="button" onClick={() => selectPolicy(p)} className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${p === policy ? "bg-accent text-[#062430]" : "bg-surface-2 text-muted hover:text-foreground"}`}>{POLICIES[p].label}</button>
        ))}
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-[auto_1fr]">
        <div className="inline-grid gap-1" style={{ gridTemplateColumns: `repeat(${C}, 1.75rem)` }} role="img" aria-label={`Agent grid, ${policy} policy, step ${step}`}>
          {Array.from({ length: R * C }).map((_, idx) => {
            const r = Math.floor(idx / C), c = idx % C;
            const isWall = walls.has(key(r, c));
            const isGoal = r === GOAL[0] && c === GOAL[1];
            const isStart = r === START[0] && c === START[1];
            const isAgent = r === pos[0] && c === pos[1];
            const onPath = visitedNow.has(key(r, c));
            let bg = "var(--surface-2)", fg = "var(--muted)";
            if (isWall) bg = "var(--border)";
            if (onPath && !isWall) { bg = "color-mix(in srgb, var(--accent) 22%, var(--surface-2))"; }
            if (isGoal) { bg = "color-mix(in srgb, #a6d98b 45%, var(--surface-2))"; fg = "var(--foreground)"; }
            if (isAgent) { bg = "var(--accent)"; fg = "#062430"; }
            return (
              <div key={idx} className="flex h-7 w-7 items-center justify-center rounded text-[11px] font-bold" style={{ background: bg, color: fg }}>
                {isAgent ? "◆" : isGoal ? "★" : isStart && !onPath ? "S" : ""}
              </div>
            );
          })}
        </div>

        <div className="text-xs">
          <div className="flex flex-wrap items-center gap-1">
            {LOOP.map((l) => (
              <span key={l} className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${l === phase && !done ? "bg-accent text-[#062430]" : "bg-surface-2 text-muted"}`}>{l}</span>
            ))}
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px] text-foreground">
            <dt className="text-muted">steps taken</dt><dd>{step}</dd>
            <dt className="text-muted">decisions</dt><dd>{Math.min(step, run.decisions)}</dd>
            {policy === "hybrid" && (<><dt className="text-muted">replans</dt><dd>{run.replans}</dd></>)}
            <dt className="text-muted">outcome</dt>
            <dd>{done ? (run.reached ? <span className="text-[#4c9a2a]">reached goal ✓</span> : <span className="text-danger">stuck ✗</span>) : "running…"}</dd>
          </dl>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setPlaying((p) => !p)} disabled={done && !playing} className="rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-[#062430] disabled:opacity-40">{playing ? "Pause" : done ? "Done" : "Run"}</button>
        <button type="button" onClick={() => { setPlaying(false); setStep((s) => Math.min(s + 1, maxStep)); }} disabled={done} className="rounded-lg border border-border px-3 py-1 text-xs font-semibold text-foreground disabled:opacity-40">Step</button>
        <button type="button" onClick={() => { setPlaying(false); setStep(0); }} className="rounded-lg border border-border px-3 py-1 text-xs font-semibold text-muted">Reset</button>
      </div>

      <p className="mt-3 text-xs text-muted">{POLICIES[policy].blurb} An <strong className="text-foreground">agent</strong> closes this loop on its own — it perceives its state, decides via a policy, acts, and observes the result — which is exactly what separates an agent from a fixed script.</p>
    </div>
  );
}
