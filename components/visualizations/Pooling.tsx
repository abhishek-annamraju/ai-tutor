"use client";

import { useState } from "react";

/**
 * CNN-layers playground — every panel is real arithmetic. Pooling downsamples a fixed feature map
 * (max / average / global-average) with genuine window reductions; 1×1 (pointwise) conv mixes channels
 * with a real weighted sum; depthwise-separable shows computed parameter savings; and a residual block
 * shows output = F(x) + x on real numbers. `focus` selects the panel.
 */

const FM = [
  [1, 3, 2, 4, 0, 1],
  [2, 8, 1, 0, 3, 2],
  [0, 1, 5, 7, 2, 1],
  [4, 2, 3, 9, 1, 0],
  [1, 0, 2, 1, 6, 4],
  [3, 1, 0, 2, 5, 2],
];

function Pool({ mode, global }: { mode: "max" | "avg"; global: boolean }) {
  const [m, setM] = useState<"max" | "avg">(mode);
  if (global) {
    const flat = FM.flat();
    const gap = flat.reduce((s, v) => s + v, 0) / flat.length;
    return (
      <div className="rounded-2xl border border-border bg-surface p-4">
        <Grid data={FM} cols={6} unit={22} />
        <p className="mt-3 text-sm text-foreground">Global average pooling → one number per channel: mean of all {flat.length} cells = <b className="text-accent">{gap.toFixed(2)}</b>.</p>
        <p className="mt-1 text-xs text-muted">GAP collapses a whole feature map to a single value, replacing giant flatten+dense layers and cutting parameters to near zero.</p>
      </div>
    );
  }
  const out = 3;
  const pooled = Array.from({ length: out }, (_, py) =>
    Array.from({ length: out }, (_, px) => {
      const win = [FM[py * 2][px * 2], FM[py * 2][px * 2 + 1], FM[py * 2 + 1][px * 2], FM[py * 2 + 1][px * 2 + 1]];
      return m === "max" ? Math.max(...win) : win.reduce((s, v) => s + v, 0) / win.length;
    })
  );
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start gap-6">
        <div><p className="mb-1 text-[11px] font-semibold text-muted">input 6×6</p><Grid data={FM} cols={6} unit={22} /></div>
        <div><p className="mb-1 text-[11px] font-semibold text-muted">{m} pool 2×2, stride 2 → 3×3</p><Grid data={pooled} cols={3} unit={30} fmt /></div>
      </div>
      <div className="mt-3 flex gap-1">
        {(["max", "avg"] as const).map((k) => (
          <button key={k} type="button" onClick={() => setM(k)} className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${k === m ? "bg-accent text-[#062430]" : "bg-surface-2 text-muted hover:text-foreground"}`}>{k} pooling</button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Each 2×2 window is reduced to one value — {m === "max" ? "the maximum keeps the strongest activation (translation-robust)." : "the mean smooths the region."} Pooling shrinks the map and grows the receptive field with no learned weights.</p>
    </div>
  );
}

function Pointwise() {
  const chan = [0.8, 0.2, 0.5]; // 3 input channels at one pixel
  const [w, setW] = useState([1, -1, 2]);
  const out = chan.reduce((s, v, i) => s + v * w[i], 0);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-sm text-foreground">A 1×1 convolution mixes channels at a single pixel — a real weighted sum across depth.</p>
      <div className="mt-3 space-y-2">
        {chan.map((v, i) => (
          <label key={i} className="flex items-center gap-2 text-xs text-muted">ch{i} = {v.toFixed(1)} · weight
            <input type="range" min={-2} max={2} value={w[i]} onChange={(e) => setW((prev) => prev.map((p, j) => (j === i ? +e.target.value : p)))} className="flex-1 accent-[color:var(--accent)]" />
            <span className="w-6 text-right font-semibold text-foreground">{w[i]}</span></label>
        ))}
      </div>
      <p className="mt-2 text-sm">output pixel = {chan.map((v, i) => `${v.toFixed(1)}·${w[i]}`).join(" + ")} = <b className="text-accent">{out.toFixed(2)}</b></p>
      <p className="mt-1 text-xs text-muted">1×1 convs change the channel count and recombine features cheaply — the workhorse of bottlenecks and Inception blocks.</p>
    </div>
  );
}

function Separable() {
  const [cin, setCin] = useState(32);
  const [cout, setCout] = useState(64);
  const K = 3;
  const standard = K * K * cin * cout;
  const separable = K * K * cin + cin * cout; // depthwise + pointwise
  const save = Math.round((1 - separable / standard) * 100);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-sm text-foreground">Depthwise-separable conv = a depthwise (per-channel) filter + a 1×1 pointwise mix. Same job, far fewer parameters.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <label className="flex items-center gap-2 text-xs text-muted">in channels
          <input type="range" min={4} max={128} step={4} value={cin} onChange={(e) => setCin(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-8 text-right font-semibold text-foreground">{cin}</span></label>
        <label className="flex items-center gap-2 text-xs text-muted">out channels
          <input type="range" min={4} max={128} step={4} value={cout} onChange={(e) => setCout(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-8 text-right font-semibold text-foreground">{cout}</span></label>
      </div>
      <div className="mt-3 space-y-1 text-sm">
        <p>Standard 3×3 conv: <b className="text-foreground">{standard.toLocaleString()}</b> params</p>
        <p>Depthwise-separable: <b className="text-foreground">{separable.toLocaleString()}</b> params</p>
        <p className="text-success font-semibold">≈ {save}% fewer parameters</p>
      </div>
      <p className="mt-1 text-xs text-muted">This is why MobileNet/Xception run on phones: the K²·Cin·Cout cost splits into K²·Cin + Cin·Cout.</p>
    </div>
  );
}

function Residual() {
  const x = [0.5, -0.3, 0.9, 0.1];
  const fx = [0.2, 0.4, -0.5, 0.3]; // learned residual
  const out = x.map((v, i) => v + fx[i]);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-sm text-foreground">A residual/skip connection adds the input back to the block&apos;s output: <span className="font-mono">out = F(x) + x</span>.</p>
      <div className="mt-3 space-y-1 font-mono text-xs">
        <p><span className="text-muted">x&nbsp;&nbsp;&nbsp;&nbsp;</span>[{x.map((v) => v.toFixed(1)).join(", ")}]</p>
        <p><span className="text-muted">F(x)&nbsp;</span>[{fx.map((v) => v.toFixed(1)).join(", ")}]</p>
        <p className="text-accent">out&nbsp;&nbsp;[{out.map((v) => v.toFixed(1)).join(", ")}]</p>
      </div>
      <p className="mt-2 text-xs text-muted">Because the gradient flows straight through the <b>+ x</b> path, very deep nets (ResNet) train without vanishing gradients — the block only has to learn the <i>residual</i> F(x).</p>
    </div>
  );
}

function Grid({ data, cols, unit, fmt }: { data: number[][]; cols: number; unit: number; fmt?: boolean }) {
  const max = Math.max(...data.flat());
  return (
    <div className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${cols}, ${unit}px)` }}>
      {data.flat().map((v, i) => (
        <div key={i} className="grid place-items-center rounded-[2px] text-[9px] font-mono text-foreground" style={{ height: unit, width: unit, background: `rgba(122,220,242,${0.1 + (v / (max || 1)) * 0.8})` }}>
          {fmt ? (+v.toFixed(1)).toString() : v}
        </div>
      ))}
    </div>
  );
}

export default function Pooling({ focus = "max-pooling" }: { focus?: string }) {
  if (focus === "average-pooling") return <Pool mode="avg" global={false} />;
  if (focus === "global-average-pooling" || focus === "fully-connected") return <Pool mode="avg" global />;
  if (focus === "1x1-conv" || focus === "pointwise") return <Pointwise />;
  if (focus === "depthwise" || focus === "separable") return <Separable />;
  if (focus === "residual" || focus === "skip") return <Residual />;
  return <Pool mode="max" global={false} />;
}
