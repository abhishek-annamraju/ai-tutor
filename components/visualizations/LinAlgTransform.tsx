"use client";

import { useRef, useState } from "react";

// A 2×2 matrix acting on space: adjust the matrix, drag a vector, and see the transform, the
// eigen-directions, determinant and norms — all computed live. `focus` foregrounds what each
// Linear Algebra topic cares about.
const SIZE = 320;
const O = SIZE / 2;
const U = 30; // px per unit
const toPx = (x: number, y: number) => ({ x: O + x * U, y: O - y * U });

export default function LinAlgTransform({ focus = "eigen" }: { focus?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [m, setM] = useState({ a: 1.4, b: 0.6, c: 0.2, d: 1.1 });
  const [v, setV] = useState({ x: 2, y: 1 });
  const [drag, setDrag] = useState(false);

  function onMove(e: React.PointerEvent) {
    if (!drag || !svgRef.current) return;
    const r = svgRef.current.getBoundingClientRect();
    const gx = Math.max(-4, Math.min(4, Math.round((((e.clientX - r.left) / r.width) * SIZE - O) / U * 2) / 2));
    const gy = Math.max(-4, Math.min(4, Math.round((O - ((e.clientY - r.top) / r.height) * SIZE) / U * 2) / 2));
    setV({ x: gx, y: gy });
  }

  const { a, b, c, d } = m;
  const Av = { x: a * v.x + b * v.y, y: c * v.x + d * v.y };
  const det = a * d - b * c;
  const tr = a + d;
  const disc = tr * tr - 4 * det;
  const realEig = disc >= 0;
  const l1 = realEig ? (tr + Math.sqrt(disc)) / 2 : 0;
  const l2 = realEig ? (tr - Math.sqrt(disc)) / 2 : 0;
  const eigVec = (l: number) => {
    // (A - lI) w = 0 -> w = (b, l - a) or (l - d, c)
    const w = Math.abs(b) > 1e-6 ? { x: b, y: l - a } : { x: l - d, y: c };
    const n = Math.hypot(w.x, w.y) || 1;
    return { x: (w.x / n) * 3.4, y: (w.y / n) * 3.4 };
  };

  const L1 = Math.abs(v.x) + Math.abs(v.y);
  const L2 = Math.hypot(v.x, v.y);
  const iHat = toPx(a, c); // image of (1,0)
  const jHat = toPx(b, d); // image of (0,1)
  const dotBasis = a * b + c * d; // orthogonality of transformed basis

  const P = toPx(v.x, v.y);
  const AP = toPx(Av.x, Av.y);
  const C = toPx(0, 0);
  const showEig = realEig && (focus === "eigen" || focus === "eigenvalues" || focus === "svd" || focus === "pca" || focus === "factorization");

  const Slider = (k: keyof typeof m) => (
    <label className="flex items-center gap-1 text-xs text-muted">
      <span className="w-3 font-mono text-foreground">{k}</span>
      <input type="range" min={-2} max={2} step={0.1} value={m[k]} onChange={(e) => setM({ ...m, [k]: +e.target.value })} className="w-full accent-[color:var(--accent)]" />
      <span className="w-8 text-right font-mono tabular-nums">{m[k].toFixed(1)}</span>
    </label>
  );

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="grid gap-4 sm:grid-cols-[320px_1fr]">
        <svg ref={svgRef} viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto w-full max-w-[320px] touch-none select-none rounded-xl bg-surface-2"
          onPointerMove={onMove} onPointerUp={() => setDrag(false)} onPointerLeave={() => setDrag(false)} role="img" aria-label="Matrix transform playground">
          {Array.from({ length: 9 }, (_, i) => i - 4).map((g) => (
            <g key={g}>
              <line x1={toPx(g, -4).x} y1={toPx(g, -4).y} x2={toPx(g, 4).x} y2={toPx(g, 4).y} stroke="var(--border)" strokeWidth={g === 0 ? 1.4 : 0.5} opacity={g === 0 ? 0.9 : 0.35} />
              <line x1={toPx(-4, g).x} y1={toPx(-4, g).y} x2={toPx(4, g).x} y2={toPx(4, g).y} stroke="var(--border)" strokeWidth={g === 0 ? 1.4 : 0.5} opacity={g === 0 ? 0.9 : 0.35} />
            </g>
          ))}
          {/* transformed unit cell */}
          <polygon points={`${C.x},${C.y} ${iHat.x},${iHat.y} ${toPx(a + b, c + d).x},${toPx(a + b, c + d).y} ${jHat.x},${jHat.y}`} fill="rgba(122,220,242,0.12)" stroke="#7adcf2" strokeWidth={1} />
          {/* eigen directions */}
          {showEig && [l1, l2].map((l, i) => {
            const e = eigVec(l);
            const p1 = toPx(-e.x, -e.y), p2 = toPx(e.x, e.y);
            return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#f3b562" strokeWidth={1.6} strokeDasharray="6 4" opacity={0.85} />;
          })}
          {/* norms overlay */}
          {focus === "norms" && (
            <>
              <circle cx={C.x} cy={C.y} r={L2 * U} fill="none" stroke="#a6d98b" strokeWidth={1} opacity={0.7} />
              <polygon points={`${toPx(L1, 0).x},${toPx(L1, 0).y} ${toPx(0, L1).x},${toPx(0, L1).y} ${toPx(-L1, 0).x},${toPx(-L1, 0).y} ${toPx(0, -L1).x},${toPx(0, -L1).y}`} fill="none" stroke="#f3b562" strokeWidth={1} opacity={0.7} />
            </>
          )}
          {/* v and Av */}
          <line x1={C.x} y1={C.y} x2={P.x} y2={P.y} stroke="#9db6c4" strokeWidth={2} />
          <line x1={C.x} y1={C.y} x2={AP.x} y2={AP.y} stroke="#5de0e6" strokeWidth={2.4} />
          <circle cx={AP.x} cy={AP.y} r={5} fill="#5de0e6" />
          <g className="cursor-grab" onPointerDown={() => setDrag(true)}>
            <circle cx={P.x} cy={P.y} r={8} fill="var(--accent)" stroke="#0a0f14" strokeWidth={1.5} />
            <text x={P.x} y={P.y + 3.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0a0f14">v</text>
          </g>
        </svg>

        <div>
          <p className="text-sm text-muted">Grey <b className="text-foreground">v</b> is yours (drag it); cyan is <b className="text-foreground">Av</b>. Tune the matrix:</p>
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">{(["a", "b", "c", "d"] as const).map((k) => <div key={k}>{Slider(k)}</div>)}</div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <Stat label="det(A)" value={det.toFixed(2)} tone="#7adcf2" hint="area scale; 0 = collapses" />
            <Stat label="eigenvalues" value={realEig ? `${l1.toFixed(2)}, ${l2.toFixed(2)}` : "complex (rotation)"} tone="#f3b562" hint="stretch factors" />
            <Stat label="‖v‖₂ (L2)" value={L2.toFixed(2)} tone="#a6d98b" hint="straight length" />
            <Stat label="‖v‖₁ (L1)" value={L1.toFixed(2)} tone="#a6d98b" hint="taxicab length" />
          </div>
          {focus === "orthogonality" && (
            <p className="mt-2 text-xs text-muted">Transformed basis dot product: <b style={{ color: Math.abs(dotBasis) < 0.05 ? "#a6d98b" : "#e87575" }}>{dotBasis.toFixed(2)}</b> — 0 means the columns stay perpendicular (orthogonal).</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone, hint }: { label: string; value: string; tone: string; hint: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface-2 p-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-muted">{label}</span>
        <span className="font-semibold tabular-nums" style={{ color: tone }}>{value}</span>
      </div>
      <p className="mt-0.5 text-[10px] text-muted">{hint}</p>
    </div>
  );
}
