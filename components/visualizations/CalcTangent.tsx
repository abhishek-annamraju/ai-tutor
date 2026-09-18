"use client";

import { useRef, useState } from "react";

// A function with a draggable point: see the tangent (the derivative/slope) and a Taylor-series
// approximation of adjustable order build up to match the curve. Real computation for x², sin x, eˣ.
const W = 340, Hh = 240, PADX = 20, PADY = 20;
const XR = 3.2; // x range ±
const YR = 4; // y range ±

type Fn = "square" | "sin" | "exp";
const F: Record<Fn, { label: string; f: (x: number) => number; d: (x: number) => number; taylor: (x: number, n: number) => number }> = {
  square: { label: "x²", f: (x) => x * x, d: (x) => 2 * x, taylor: (x) => x * x },
  sin: { label: "sin x", f: Math.sin, d: Math.cos, taylor: (x, n) => { let s = 0; for (let k = 0; k <= n; k++) { const p = 2 * k + 1; if (p > n) break; s += (Math.pow(-1, k) / fact(p)) * Math.pow(x, p); } return s; } },
  exp: { label: "eˣ", f: Math.exp, d: Math.exp, taylor: (x, n) => { let s = 0; for (let k = 0; k <= n; k++) s += Math.pow(x, k) / fact(k); return s; } },
};
function fact(n: number) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }

const sx = (x: number) => PADX + ((x + XR) / (2 * XR)) * (W - 2 * PADX);
const sy = (y: number) => Hh - PADY - ((y + YR) / (2 * YR)) * (Hh - 2 * PADY);

export default function CalcTangent({ focus = "gradient" }: { focus?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [fn, setFn] = useState<Fn>(focus === "taylor-series" ? "exp" : "square");
  const [x0, setX0] = useState(1);
  const [order, setOrder] = useState(3);
  const [drag, setDrag] = useState(false);
  const cur = F[fn];

  function onMove(e: React.PointerEvent) {
    if (!drag || !svgRef.current) return;
    const r = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const x = Math.max(-XR, Math.min(XR, ((px - PADX) / (W - 2 * PADX)) * 2 * XR - XR));
    setX0(Math.round(x * 10) / 10);
  }

  const pts = (g: (x: number) => number) => {
    const out: string[] = [];
    for (let i = 0; i <= 120; i++) { const x = -XR + (i / 120) * 2 * XR; const y = g(x); if (y >= -YR - 1 && y <= YR + 1) out.push(`${sx(x).toFixed(1)},${sy(Math.max(-YR - 1, Math.min(YR + 1, y))).toFixed(1)}`); }
    return out.join(" ");
  };

  const slope = cur.d(x0);
  const y0 = cur.f(x0);
  const tangent = (x: number) => y0 + slope * (x - x0);
  const showTaylor = focus === "taylor-series";

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {(Object.keys(F) as Fn[]).map((k) => (
          <button key={k} onClick={() => setFn(k)} className={`rounded-full px-3 py-1 text-xs font-medium ${fn === k ? "bg-accent text-[#0a0f14]" : "bg-surface-2 text-muted hover:text-foreground"}`}>{F[k].label}</button>
        ))}
        {showTaylor && (
          <label className="ml-auto flex items-center gap-2 text-xs text-muted">order {order}
            <input type="range" min={0} max={8} step={1} value={order} onChange={(e) => setOrder(+e.target.value)} className="accent-[color:var(--accent)]" />
          </label>
        )}
      </div>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${Hh}`} className="w-full touch-none select-none rounded-xl bg-surface-2"
        onPointerMove={onMove} onPointerUp={() => setDrag(false)} onPointerLeave={() => setDrag(false)} role="img" aria-label="Function, tangent and Taylor approximation">
        <line x1={sx(-XR)} y1={sy(0)} x2={sx(XR)} y2={sy(0)} stroke="var(--border)" />
        <line x1={sx(0)} y1={sy(-YR)} x2={sx(0)} y2={sy(YR)} stroke="var(--border)" />
        {showTaylor && <polyline points={pts((x) => cur.taylor(x, order))} fill="none" stroke="#f3b562" strokeWidth={2} strokeDasharray="6 4" opacity={0.9} />}
        <polyline points={pts(cur.f)} fill="none" stroke="#7adcf2" strokeWidth={2.4} />
        {!showTaylor && <line x1={sx(x0 - 2)} y1={sy(tangent(x0 - 2))} x2={sx(x0 + 2)} y2={sy(tangent(x0 + 2))} stroke="#a6d98b" strokeWidth={2} />}
        <g className="cursor-grab" onPointerDown={() => setDrag(true)}>
          <circle cx={sx(x0)} cy={sy(y0)} r={7} fill="var(--accent)" stroke="#0a0f14" strokeWidth={1.5} />
        </g>
      </svg>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted">
        <span>x = <b className="text-foreground tabular-nums">{x0.toFixed(1)}</b></span>
        <span>f(x) = <b className="text-foreground tabular-nums">{y0.toFixed(2)}</b></span>
        <span>slope f′(x) = <b style={{ color: "#a6d98b" }} className="tabular-nums">{slope.toFixed(2)}</b></span>
        {showTaylor && <span>Taylor(order {order}) error = <b style={{ color: "#f3b562" }} className="tabular-nums">{Math.abs(cur.f(x0) - cur.taylor(x0, order)).toFixed(3)}</b></span>}
      </div>
    </div>
  );
}
