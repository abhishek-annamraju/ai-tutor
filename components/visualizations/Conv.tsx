"use client";

import { useState } from "react";

/**
 * CNN-fundamentals playground — a real 2D convolution. The input image, the 3×3 kernel, and the
 * stride / padding / dilation are all live, and the output feature map is genuinely computed by sliding
 * the kernel and summing products. Click an output cell to see its receptive field and the exact
 * sum-of-products that produced it. `focus` just shifts which control is highlighted.
 */

const N = 9;
// A fixed grayscale "image": a bright diagonal stroke on a dim field (0..1).
const IMAGE: number[][] = Array.from({ length: N }, (_, y) =>
  Array.from({ length: N }, (_, x) => {
    const diag = Math.max(0, 1 - Math.abs(x - y) * 0.55);
    const edge = x > 4 ? 0.25 : 0;
    return Math.min(1, diag + edge + 0.08);
  })
);

type Kernel = { name: string; k: number[][] };
const KERNELS: Kernel[] = [
  { name: "Edge", k: [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]] },
  { name: "Sharpen", k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
  { name: "Blur", k: [[1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9]] },
  { name: "Sobel-x", k: [[1, 0, -1], [2, 0, -2], [1, 0, -1]] },
  { name: "Identity", k: [[0, 0, 0], [0, 1, 0], [0, 0, 0]] },
];

function convolve(img: number[][], ker: number[][], stride: number, pad: number, dil: number) {
  const span = 2 * dil + 1; // effective kernel size for a 3-tap kernel
  const out = Math.floor((N + 2 * pad - span) / stride) + 1;
  const map: number[][] = [];
  for (let oy = 0; oy < out; oy++) {
    const row: number[] = [];
    for (let ox = 0; ox < out; ox++) {
      let sum = 0;
      for (let ky = 0; ky < 3; ky++)
        for (let kx = 0; kx < 3; kx++) {
          const iy = oy * stride - pad + ky * dil;
          const ix = ox * stride - pad + kx * dil;
          const v = iy >= 0 && iy < N && ix >= 0 && ix < N ? img[iy][ix] : 0;
          sum += v * ker[ky][kx];
        }
      row.push(sum);
    }
    map.push(row);
  }
  return { map, out };
}

const cell = (v: number, max: number) => {
  // positive → accent (cyan), negative → warning (amber)
  const t = Math.max(-1, Math.min(1, v / (max || 1)));
  return t >= 0 ? `rgba(122,220,242,${0.12 + t * 0.8})` : `rgba(243,181,98,${0.12 + -t * 0.8})`;
};

export default function Conv({ focus = "convolution" }: { focus?: string }) {
  const [ki, setKi] = useState(0);
  const [stride, setStride] = useState(focus === "stride" ? 2 : 1);
  const [pad, setPad] = useState(focus === "padding" ? 1 : 0);
  const [dil, setDil] = useState(focus === "dilation" ? 2 : 1);
  const ker = KERNELS[ki].k;
  const { map, out } = convolve(IMAGE, ker, stride, pad, dil);
  const [sel, setSel] = useState<[number, number]>([0, 0]);
  const [soy, sox] = [Math.min(sel[0], out - 1), Math.min(sel[1], out - 1)];

  // receptive-field input cells for the selected output cell
  const rf = new Set<string>();
  const terms: { v: number; k: number }[] = [];
  for (let ky = 0; ky < 3; ky++)
    for (let kx = 0; kx < 3; kx++) {
      const iy = soy * stride - pad + ky * dil;
      const ix = sox * stride - pad + kx * dil;
      if (iy >= 0 && iy < N && ix >= 0 && ix < N) {
        rf.add(`${iy}-${ix}`);
        terms.push({ v: IMAGE[iy][ix], k: ker[ky][kx] });
      }
    }
  const dot = terms.reduce((s, t) => s + t.v * t.k, 0);
  const maxAbs = Math.max(...map.flat().map(Math.abs), 0.001);

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start gap-5">
        {/* input */}
        <div>
          <p className="mb-1 text-[11px] font-semibold text-muted">input {N}×{N}</p>
          <div className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${N}, 16px)` }}>
            {IMAGE.map((row, y) =>
              row.map((v, x) => (
                <div key={`${y}-${x}`} className="h-4 w-4 rounded-[2px]" style={{ background: `rgba(207,238,244,${0.06 + v * 0.85})`, outline: rf.has(`${y}-${x}`) ? "1.5px solid var(--accent)" : "none" }} />
              ))
            )}
          </div>
        </div>

        {/* kernel */}
        <div>
          <p className="mb-1 text-[11px] font-semibold text-muted">kernel 3×3</p>
          <div className="grid gap-[2px]" style={{ gridTemplateColumns: "repeat(3, 30px)" }}>
            {ker.flat().map((v, i) => (
              <div key={i} className="grid h-[26px] w-[30px] place-items-center rounded-[3px] border border-border bg-surface-2 text-[9px] font-mono text-foreground">
                {(+v.toFixed(2)).toString()}
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {KERNELS.map((k, i) => (
              <button key={k.name} type="button" onClick={() => setKi(i)} className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${i === ki ? "bg-accent text-[#062430]" : "bg-surface-2 text-muted hover:text-foreground"}`}>{k.name}</button>
            ))}
          </div>
        </div>

        {/* output */}
        <div>
          <p className="mb-1 text-[11px] font-semibold text-muted">feature map {out}×{out}</p>
          <div className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${out}, 18px)` }}>
            {map.map((row, y) =>
              row.map((v, x) => (
                <button key={`${y}-${x}`} type="button" onClick={() => setSel([y, x])}
                  className="h-[18px] w-[18px] rounded-[2px]" title={`(${y},${x}) = ${v.toFixed(2)}`}
                  style={{ background: cell(v, maxAbs), outline: y === soy && x === sox ? "1.5px solid #fff" : "none" }} />
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <label className="flex items-center gap-2 text-[11px] text-muted">stride
          <input type="range" min={1} max={3} value={stride} onChange={(e) => setStride(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-3 font-semibold text-foreground">{stride}</span></label>
        <label className="flex items-center gap-2 text-[11px] text-muted">padding
          <input type="range" min={0} max={2} value={pad} onChange={(e) => setPad(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-3 font-semibold text-foreground">{pad}</span></label>
        <label className="flex items-center gap-2 text-[11px] text-muted">dilation
          <input type="range" min={1} max={2} value={dil} onChange={(e) => setDil(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-3 font-semibold text-foreground">{dil}</span></label>
      </div>

      <p className="mt-2 text-xs text-muted">
        Output size = ⌊(N + 2·pad − (dilation·2 + 1)) / stride⌋ + 1 = <b className="text-foreground">{out}×{out}</b>.
        Cell ({soy},{sox}) is the sum of its receptive field (outlined) × the kernel = <b className="text-foreground">{dot.toFixed(2)}</b>.
        The <i>same</i> kernel weights slide across every position — that&apos;s parameter sharing and local connectivity.
      </p>
    </div>
  );
}
