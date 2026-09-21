"use client";

import { useState } from "react";

/**
 * Compute-foundations playground — a real roofline model plus a memory-hierarchy ladder.
 *  • roofline: attainable performance = min(peak FLOP/s, arithmetic-intensity × bandwidth). The ridge
 *    point (peak/BW) divides memory-bound from compute-bound; real kernels are placed by their FLOP/byte
 *    and classified. Move "your kernel" and watch the bound flip.
 *  • hierarchy: the real latency/bandwidth ladder from registers to PCIe — why data movement, not FLOPs,
 *    usually limits AI workloads.
 * `focus` selects the view.
 */

const PEAK = 60;   // TFLOP/s (FP32)
const BW = 2.0;    // TB/s  → ridge point = PEAK/BW (FLOP/byte)
const RIDGE = PEAK / BW; // 30 FLOP/byte

const KERNELS = [
  { name: "SAXPY", ai: 0.25 },
  { name: "element-wise", ai: 0.5 },
  { name: "attention", ai: 4 },
  { name: "conv", ai: 20 },
  { name: "GEMM (large)", ai: 60 },
];
const attain = (ai: number) => Math.min(PEAK, ai * BW); // TFLOP/s

function RooflinePanel() {
  const [ai, setAi] = useState(8);
  const yours = attain(ai);
  const bound = ai < RIDGE ? "memory-bound" : "compute-bound";
  const W = 300, H = 170, pad = 30;
  // log-log axes
  const AImin = 0.1, AImax = 100, Pmin = 1, Pmax = PEAK * 1.2;
  const lx = (v: number) => pad + (Math.log10(v) - Math.log10(AImin)) / (Math.log10(AImax) - Math.log10(AImin)) * (W - pad - 8);
  const ly = (v: number) => H - pad - (Math.log10(v) - Math.log10(Pmin)) / (Math.log10(Pmax) - Math.log10(Pmin)) * (H - pad - 10);
  const pts = [0.1, 0.3, 1, 3, 10, 30, 100].map((a) => `${lx(a)},${ly(attain(a))}`).join(" ");

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] text-muted">peak <span className="font-mono text-foreground">{PEAK} TFLOP/s</span> · bandwidth <span className="font-mono text-foreground">{BW} TB/s</span> · ridge <span className="font-mono text-foreground">{RIDGE} FLOP/byte</span></p>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full" role="img" aria-label="roofline model">
        <line x1={pad} y1={H - pad} x2={W - 8} y2={H - pad} stroke="var(--border)" />
        <line x1={pad} y1={10} x2={pad} y2={H - pad} stroke="var(--border)" />
        <line x1={lx(RIDGE)} y1={10} x2={lx(RIDGE)} y2={H - pad} stroke="var(--border)" strokeDasharray="3 3" />
        <text x={lx(RIDGE)} y={18} fontSize="7" fill="var(--muted)" textAnchor="middle">ridge</text>
        <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={pts} />
        {KERNELS.map((k) => (
          <g key={k.name}>
            <circle cx={lx(k.ai)} cy={ly(attain(k.ai))} r="2.5" fill={k.ai < RIDGE ? "#f3b562" : "#a6d98b"} />
            <text x={lx(k.ai)} y={ly(attain(k.ai)) - 4} fontSize="6.5" fill="var(--muted)" textAnchor="middle">{k.name}</text>
          </g>
        ))}
        <circle cx={lx(ai)} cy={ly(yours)} r="4" fill="var(--accent)" stroke="#062430" strokeWidth="1" />
        <text x={W / 2} y={H - 2} fontSize="8" fill="var(--muted)" textAnchor="middle">arithmetic intensity (FLOP/byte, log)</text>
        <text x={10} y={H / 2} fontSize="8" fill="var(--muted)" transform={`rotate(-90 10 ${H / 2})`} textAnchor="middle">TFLOP/s (log)</text>
      </svg>
      <label className="mt-1 flex items-center gap-2 text-xs text-muted">your kernel — arithmetic intensity
        <input type="range" min={-1} max={2} step={0.05} value={Math.log10(ai)} onChange={(e) => setAi(+(10 ** +e.target.value).toFixed(2))} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-16 text-right font-mono text-foreground">{ai} F/B</span></label>
      <div className="mt-2 rounded-lg border border-accent/30 bg-accent/5 p-2 text-xs">
        attainable <span className="font-mono font-semibold text-foreground">{yours.toFixed(1)} TFLOP/s</span> ({(yours / PEAK * 100).toFixed(0)}% of peak) — <span className="font-semibold" style={{ color: bound === "memory-bound" ? "#c9812f" : "#4c9a2a" }}>{bound}</span>
      </div>
      <p className="mt-2 text-xs text-muted">Below the ridge, performance is capped by <strong className="text-foreground">bandwidth</strong> — you finish the math faster than you can feed data, so the chip starves. Most AI kernels (attention, element-wise) live here, which is why memory movement, not raw FLOPs, usually decides speed.</p>
    </div>
  );
}

const LADDER = [
  { name: "register", lat: "~0.3 ns", bw: "~20 TB/s", rel: 1.0 },
  { name: "L1 / shared", lat: "~1 ns", bw: "~10 TB/s", rel: 0.9 },
  { name: "L2 cache", lat: "~5 ns", bw: "~5 TB/s", rel: 0.6 },
  { name: "HBM (global)", lat: "~400 ns", bw: "~2 TB/s", rel: 0.35 },
  { name: "NVLink", lat: "~1 µs", bw: "~0.9 TB/s", rel: 0.15 },
  { name: "PCIe", lat: "~2 µs", bw: "~64 GB/s", rel: 0.04 },
];
function HierarchyPanel() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] font-semibold text-muted">memory hierarchy — closer = faster & smaller, farther = slower & bigger</p>
      <div className="mt-2 space-y-1.5">
        {LADDER.map((m) => (
          <div key={m.name} className="flex items-center gap-2 text-xs">
            <span className="w-24 shrink-0 text-foreground">{m.name}</span>
            <div className="h-3 flex-1 overflow-hidden rounded bg-surface-2"><div className="h-full rounded" style={{ width: `${m.rel * 100}%`, background: "var(--accent)" }} /></div>
            <span className="w-16 shrink-0 text-right font-mono text-muted">{m.lat}</span>
            <span className="w-20 shrink-0 text-right font-mono text-foreground">{m.bw}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Each step out is orders of magnitude slower. Fast kernels keep data in registers/shared memory and touch HBM as little as possible; crossing PCIe to the CPU is the slowest move of all. This ladder is why <strong className="text-foreground">data locality</strong> dominates GPU performance.</p>
    </div>
  );
}

export default function Roofline({ focus = "roofline" }: { focus?: string }) {
  if (focus === "memory-hierarchy" || focus === "bandwidth") return <HierarchyPanel />;
  return <RooflinePanel />;
}
