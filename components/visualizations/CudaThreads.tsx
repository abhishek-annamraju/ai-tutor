"use client";

import { useMemo, useState } from "react";

/**
 * CUDA-fundamentals playground — three real calculators.
 *  • indexing: map a grid of blocks × threads onto a 1D array with the real global index
 *    (blockIdx·blockDim + threadIdx); out-of-bounds threads are computed and flagged.
 *  • coalescing: a 32-thread warp accesses memory at a stride; the number of 128-byte transactions is
 *    computed from the distinct cache lines touched, with real efficiency.
 *  • occupancy: active warps/SM given block size, registers/thread, and shared memory/block against real
 *    SM limits — with the actual limiting factor identified.
 * `focus` selects the calculator.
 */

function IndexingPanel() {
  const [blockDim, setBlockDim] = useState(4);
  const [gridDim, setGridDim] = useState(4);
  const [n, setN] = useState(13);
  const totalThreads = blockDim * gridDim;
  const cells = useMemo(() => Array.from({ length: totalThreads }, (_, gid) => ({ gid, block: Math.floor(gid / blockDim), thread: gid % blockDim, oob: gid >= n })), [blockDim, gridDim, n, totalThreads]);
  const active = cells.filter((c) => !c.oob).length;
  const covered = active >= n;

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] text-muted">global index = <span className="font-mono text-foreground">blockIdx · blockDim + threadIdx</span> — each thread handles one array element</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <label className="text-xs text-muted">blockDim<input type="range" min={1} max={8} value={blockDim} onChange={(e) => setBlockDim(+e.target.value)} className="w-full accent-[color:var(--accent)]" /><span className="font-mono text-foreground">{blockDim}</span></label>
        <label className="text-xs text-muted">gridDim<input type="range" min={1} max={6} value={gridDim} onChange={(e) => setGridDim(+e.target.value)} className="w-full accent-[color:var(--accent)]" /><span className="font-mono text-foreground">{gridDim}</span></label>
        <label className="text-xs text-muted">array size N<input type="range" min={1} max={48} value={n} onChange={(e) => setN(+e.target.value)} className="w-full accent-[color:var(--accent)]" /><span className="font-mono text-foreground">{n}</span></label>
      </div>
      <div className="mt-3 flex flex-wrap gap-1">
        {cells.map((c) => (
          <div key={c.gid} title={`block ${c.block}, thread ${c.thread} → idx ${c.gid}`} className="flex h-8 w-8 flex-col items-center justify-center rounded text-[9px] font-mono" style={{ background: c.oob ? "color-mix(in srgb,#e5484d 16%,var(--surface-2))" : `color-mix(in srgb, var(--accent) ${12 + (c.block % 6) * 8}%, var(--surface-2))`, color: c.oob ? "#e5484d" : "var(--foreground)", outline: c.thread === 0 ? "1px solid var(--border)" : "none" }}>
            <span className="font-semibold">{c.gid}</span>
            <span className="opacity-70">{c.oob ? "oob" : `b${c.block}`}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs" style={{ color: covered ? "#4c9a2a" : "#e5484d" }}>{totalThreads} threads launched · {active} do work · {totalThreads - active} idle (out-of-bounds). {covered ? "✓ array fully covered" : "✗ threads < N — some elements unprocessed"}</p>
      <p className="mt-2 text-xs text-muted">You launch a grid of equal-size blocks, so total threads usually overshoot N. The kernel guards with <span className="font-mono">if (idx &lt; N)</span> so extra threads do nothing — and you must launch <em>enough</em> blocks to cover every element.</p>
    </div>
  );
}

function CoalescePanel() {
  const [stride, setStride] = useState(1);
  const WARP = 32, LINE = 128, ELEM = 4; // bytes
  const { transactions, eff } = useMemo(() => {
    const lines = new Set<number>();
    for (let t = 0; t < WARP; t++) lines.add(Math.floor((t * stride * ELEM) / LINE));
    const transactions = lines.size;
    return { transactions, eff: 1 / transactions };
  }, [stride]);

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] text-muted">a 32-thread warp reads floats at address <span className="font-mono text-foreground">base + threadIdx · stride</span>; each 128-byte cache line = one memory transaction</p>
      <label className="mt-2 flex items-center gap-2 text-xs text-muted">access stride
        <input type="range" min={1} max={32} value={stride} onChange={(e) => setStride(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-8 text-right font-mono text-foreground">{stride}</span></label>
      <div className="mt-3 flex flex-wrap gap-0.5">
        {Array.from({ length: WARP }, (_, t) => {
          const line = Math.floor((t * stride * ELEM) / LINE);
          return <div key={t} className="h-5 w-5 rounded-sm text-center text-[8px] leading-5" style={{ background: `color-mix(in srgb, var(--accent) ${18 + (line % 8) * 10}%, var(--surface-2))`, color: "var(--foreground)" }} title={`thread ${t} → line ${line}`}>{line}</div>;
        })}
      </div>
      <div className="mt-3 rounded-lg border border-accent/30 bg-accent/5 p-2 text-xs">
        <span className="font-mono font-semibold text-foreground">{transactions}</span> transaction{transactions > 1 ? "s" : ""} for 32 threads · efficiency <span className="font-mono font-semibold" style={{ color: eff > 0.5 ? "#4c9a2a" : eff > 0.2 ? "#c9812f" : "#e5484d" }}>{(eff * 100).toFixed(0)}%</span>
      </div>
      <p className="mt-2 text-xs text-muted">Stride 1 is <strong className="text-foreground">coalesced</strong>: all 32 threads hit one cache line → one transaction. Larger strides scatter across lines, so the GPU issues many transactions for the same 32 values — wasting bandwidth. Coalesced access is often the single biggest CUDA speedup.</p>
    </div>
  );
}

function OccupancyPanel() {
  const [block, setBlock] = useState(256);
  const [regs, setRegs] = useState(32);
  const [smem, setSmem] = useState(8192);
  const LIM = { threads: 2048, warps: 64, regsSM: 65536, smemSM: 49152, blocksSM: 32, warp: 32 };
  const warpsPerBlock = Math.ceil(block / LIM.warp);
  const byThreads = Math.floor(LIM.threads / block);
  const byRegs = Math.floor(LIM.regsSM / (regs * block));
  const bySmem = smem > 0 ? Math.floor(LIM.smemSM / smem) : LIM.blocksSM;
  const byHw = LIM.blocksSM;
  const cands = [["threads", byThreads], ["registers", byRegs], ["shared mem", bySmem], ["max blocks", byHw]] as const;
  const activeBlocks = Math.max(0, Math.min(byThreads, byRegs, bySmem, byHw));
  const limiter = cands.reduce((a, c) => (c[1] < a[1] ? c : a))[0];
  const activeWarps = activeBlocks * warpsPerBlock;
  const occ = Math.min(1, activeWarps / LIM.warps);

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] text-muted">occupancy = active warps ÷ max warps per SM (64). More resident warps hide memory latency.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <label className="text-xs text-muted">block size<input type="range" min={32} max={1024} step={32} value={block} onChange={(e) => setBlock(+e.target.value)} className="w-full accent-[color:var(--accent)]" /><span className="font-mono text-foreground">{block}</span></label>
        <label className="text-xs text-muted">regs/thread<input type="range" min={16} max={128} step={4} value={regs} onChange={(e) => setRegs(+e.target.value)} className="w-full accent-[color:var(--accent)]" /><span className="font-mono text-foreground">{regs}</span></label>
        <label className="text-xs text-muted">smem/block<input type="range" min={0} max={49152} step={2048} value={smem} onChange={(e) => setSmem(+e.target.value)} className="w-full accent-[color:var(--accent)]" /><span className="font-mono text-foreground">{(smem / 1024).toFixed(0)}KB</span></label>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-4 flex-1 overflow-hidden rounded bg-surface-2"><div className="h-full rounded" style={{ width: `${occ * 100}%`, background: occ > 0.6 ? "#a6d98b" : occ > 0.3 ? "#f3b562" : "#e5484d" }} /></div>
        <span className="font-mono text-sm font-semibold text-foreground">{(occ * 100).toFixed(0)}%</span>
      </div>
      <p className="mt-1 text-[11px] text-muted">{activeBlocks} blocks × {warpsPerBlock} warps = {activeWarps} active warps · limited by <span className="font-semibold text-foreground">{limiter}</span></p>
      <p className="mt-2 text-xs text-muted">Each SM has fixed registers and shared memory; a block that hogs them lets fewer blocks run at once, lowering occupancy. Low occupancy means fewer warps to hide the ~400ns HBM latency — so the SM stalls. Tuning block size and per-thread resources is core kernel optimization.</p>
    </div>
  );
}

export default function CudaThreads({ focus = "threads-blocks" }: { focus?: string }) {
  if (focus === "coalescing" || focus === "global-memory") return <CoalescePanel />;
  if (focus === "occupancy" || focus === "shared-memory" || focus === "kernel-optimization" || focus === "cuda-profiling") return <OccupancyPanel />;
  return <IndexingPanel />;
}
