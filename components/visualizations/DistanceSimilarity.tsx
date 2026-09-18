"use client";

import { useRef, useState } from "react";

// Real computation of four similarity/distance measures between two draggable points, A and B.
// The `metric` prop foregrounds one (highlighted visual + card) while all values stay visible, so
// the same component teaches every topic in the Similarity & Distance subdomain.
type Metric = "euclidean" | "manhattan" | "cosine" | "mahalanobis" | "all";

const SIZE = 340;
const ORIGIN = SIZE / 2;
const UNIT = 22; // px per grid unit
const RANGE = 7;

// Fixed correlated cloud for Mahalanobis (mean at origin). Σ = [[4,2],[2,3]].
const SIGMA_INV = [
  [0.375, -0.25],
  [-0.25, 0.5],
]; // inverse of Σ, det = 8
// Σ eigen: angle ≈ 38°, so the "normal region" ellipse tilts up-right.
const ELLIPSE = { rx: Math.sqrt(5.56) * 2 * UNIT, ry: Math.sqrt(1.44) * 2 * UNIT, angle: 38 };

const toPx = (gx: number, gy: number) => ({ x: ORIGIN + gx * UNIT, y: ORIGIN - gy * UNIT });
const fmt = (n: number) => n.toFixed(2);

export default function DistanceSimilarity({ metric = "all" }: { metric?: Metric }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [a, setA] = useState({ x: 3, y: 2 });
  const [b, setB] = useState({ x: -2, y: 3 });
  const [drag, setDrag] = useState<"a" | "b" | null>(null);

  function pointerToGrid(e: React.PointerEvent) {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * SIZE;
    const py = ((e.clientY - rect.top) / rect.height) * SIZE;
    const gx = Math.max(-RANGE, Math.min(RANGE, Math.round(((px - ORIGIN) / UNIT) * 2) / 2));
    const gy = Math.max(-RANGE, Math.min(RANGE, Math.round(((ORIGIN - py) / UNIT) * 2) / 2));
    return { x: gx, y: gy };
  }
  function onMove(e: React.PointerEvent) {
    if (!drag) return;
    const g = pointerToGrid(e);
    if (!g) return;
    (drag === "a" ? setA : setB)(g);
  }

  // --- real computations ---
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const euclidean = Math.hypot(dx, dy);
  const manhattan = Math.abs(dx) + Math.abs(dy);
  const magA = Math.hypot(a.x, a.y);
  const magB = Math.hypot(b.x, b.y);
  const cosine = magA === 0 || magB === 0 ? 0 : (a.x * b.x + a.y * b.y) / (magA * magB);
  // Mahalanobis distance of B from the cloud (mean 0):
  const mB = [
    SIGMA_INV[0][0] * b.x + SIGMA_INV[0][1] * b.y,
    SIGMA_INV[1][0] * b.x + SIGMA_INV[1][1] * b.y,
  ];
  const mahalanobis = Math.sqrt(Math.max(0, b.x * mB[0] + b.y * mB[1]));

  const A = toPx(a.x, a.y);
  const B = toPx(b.x, b.y);
  const O = toPx(0, 0);
  const on = (m: Metric) => metric === "all" || metric === m;
  const showCloud = on("mahalanobis");

  const cards: { key: Metric; label: string; value: string; hint: string; tone: string }[] = [
    { key: "euclidean", label: "Euclidean", value: fmt(euclidean), hint: "straight line", tone: "#7adcf2" },
    { key: "manhattan", label: "Manhattan", value: fmt(manhattan), hint: "grid path", tone: "#a6d98b" },
    { key: "cosine", label: "Cosine sim", value: fmt(cosine), hint: "angle, 1=same dir", tone: "#f3b562" },
    { key: "mahalanobis", label: "Mahalanobis", value: fmt(mahalanobis), hint: "vs. data cloud (B)", tone: "#e87575" },
  ];

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="grid gap-4 sm:grid-cols-[340px_1fr]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="mx-auto w-full max-w-[340px] touch-none select-none rounded-xl bg-surface-2"
          onPointerMove={onMove}
          onPointerUp={() => setDrag(null)}
          onPointerLeave={() => setDrag(null)}
          role="img"
          aria-label="Interactive distance and similarity plot with two draggable points"
        >
          {/* grid */}
          {Array.from({ length: RANGE * 2 + 1 }, (_, i) => i - RANGE).map((g) => (
            <g key={g}>
              <line x1={toPx(g, -RANGE).x} y1={toPx(g, -RANGE).y} x2={toPx(g, RANGE).x} y2={toPx(g, RANGE).y} stroke="var(--border)" strokeWidth={g === 0 ? 1.4 : 0.5} opacity={g === 0 ? 0.9 : 0.4} />
              <line x1={toPx(-RANGE, g).x} y1={toPx(-RANGE, g).y} x2={toPx(RANGE, g).x} y2={toPx(RANGE, g).y} stroke="var(--border)" strokeWidth={g === 0 ? 1.4 : 0.5} opacity={g === 0 ? 0.9 : 0.4} />
            </g>
          ))}

          {/* Mahalanobis cloud region */}
          {showCloud && (
            <>
              <ellipse cx={O.x} cy={O.y} rx={ELLIPSE.rx} ry={ELLIPSE.ry} transform={`rotate(${-ELLIPSE.angle} ${O.x} ${O.y})`} fill="rgba(232,117,117,0.12)" stroke="#e87575" strokeWidth={1} strokeDasharray="4 4" />
              <text x={O.x} y={O.y - ELLIPSE.rx - 6} textAnchor="middle" fontSize="9" fill="#e87575">data cloud (2σ)</text>
            </>
          )}

          {/* Manhattan L-path */}
          {on("manhattan") && (
            <polyline points={`${A.x},${A.y} ${B.x},${A.y} ${B.x},${B.y}`} fill="none" stroke="#a6d98b" strokeWidth={2} strokeDasharray="5 4" opacity={metric === "manhattan" ? 1 : 0.55} />
          )}
          {/* Euclidean line */}
          {on("euclidean") && <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="#7adcf2" strokeWidth={2.4} opacity={metric === "euclidean" ? 1 : 0.6} />}
          {/* Cosine: vectors from origin + arc */}
          {on("cosine") && (
            <>
              <line x1={O.x} y1={O.y} x2={A.x} y2={A.y} stroke="#f3b562" strokeWidth={1.8} opacity={0.8} />
              <line x1={O.x} y1={O.y} x2={B.x} y2={B.y} stroke="#f3b562" strokeWidth={1.8} opacity={0.8} />
            </>
          )}

          {/* points */}
          <Handle p={A} label="A" onDown={() => setDrag("a")} />
          <Handle p={B} label="B" onDown={() => setDrag("b")} />
        </svg>

        <div>
          <p className="text-sm text-muted">
            Drag <b className="text-foreground">A</b> and <b className="text-foreground">B</b>. Every measure recomputes live.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {cards.map((c) => {
              const active = metric === c.key || metric === "all";
              const focused = metric === c.key;
              return (
                <div
                  key={c.key}
                  className="rounded-lg border p-2.5"
                  style={{
                    borderColor: focused ? c.tone : "var(--border)",
                    background: focused ? `${c.tone}1a` : "var(--surface-2)",
                    opacity: active ? 1 : 0.5,
                  }}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs text-muted">{c.label}</span>
                    <span className="text-base font-semibold tabular-nums" style={{ color: c.tone }}>{c.value}</span>
                  </div>
                  <p className="mt-0.5 text-[10px] text-muted">{c.hint}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted tabular-nums">
            A = ({a.x}, {a.y}) · B = ({b.x}, {b.y})
          </p>
        </div>
      </div>
    </div>
  );
}

function Handle({ p, label, onDown }: { p: { x: number; y: number }; label: string; onDown: () => void }) {
  return (
    <g className="cursor-grab" onPointerDown={onDown}>
      <circle cx={p.x} cy={p.y} r={9} fill="var(--accent)" stroke="#0a0f14" strokeWidth={1.5} />
      <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0a0f14">{label}</text>
    </g>
  );
}
