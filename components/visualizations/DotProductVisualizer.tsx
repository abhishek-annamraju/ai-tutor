"use client";

import { useRef, useState } from "react";
import { clamp, pxToScale, scaleToPx } from "@/lib/viz-utils";
import { Pill } from "@/components/ui/Card";

const SIZE = 320;
const DOMAIN = 5;
const toPx = (v: number) => scaleToPx(v, -DOMAIN, DOMAIN, 0, SIZE);
const toVal = (px: number) => pxToScale(px, -DOMAIN, DOMAIN, 0, SIZE);

export default function DotProductVisualizer() {
  const [a] = useState({ x: 4, y: 1 });
  const [b, setB] = useState({ x: 1, y: 3 });
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const dot = a.x * b.x + a.y * b.y;
  const magA = Math.hypot(a.x, a.y);
  const magB = Math.hypot(b.x, b.y);
  const cosTheta = clamp(dot / (magA * magB || 1), -1, 1);
  const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;

  // Projection of b onto a
  const projScale = dot / (magA * magA || 1);
  const proj = { x: a.x * projScale, y: a.y * projScale };

  function updateB(clientX: number, clientY: number) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((clientX - rect.left) / rect.width) * SIZE;
    const py = ((clientY - rect.top) / rect.height) * SIZE;
    setB({
      x: clamp(Math.round(toVal(px) * 10) / 10, -DOMAIN, DOMAIN),
      y: clamp(Math.round(-toVal(py) * 10) / 10, -DOMAIN, DOMAIN),
    });
  }

  const origin = toPx(0);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-8">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="w-full max-w-[440px] touch-none select-none rounded-xl border border-border bg-background"
        onPointerDown={(e) => {
          dragging.current = true;
          (e.target as Element).setPointerCapture(e.pointerId);
          updateB(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => dragging.current && updateB(e.clientX, e.clientY)}
        onPointerUp={() => (dragging.current = false)}
      >
        {Array.from({ length: 11 }, (_, i) => i - 5).map((g) => (
          <g key={g} stroke="var(--border)" strokeWidth={g === 0 ? 1.5 : 0.5}>
            <line x1={toPx(g)} y1={0} x2={toPx(g)} y2={SIZE} />
            <line x1={0} y1={toPx(g)} x2={SIZE} y2={toPx(g)} />
          </g>
        ))}

        {/* projection dashed guide */}
        <line
          x1={toPx(b.x)}
          y1={toPx(-b.y)}
          x2={toPx(proj.x)}
          y2={toPx(-proj.y)}
          stroke="var(--muted)"
          strokeWidth={1}
          strokeDasharray="4 4"
        />
        {/* projection line on a */}
        <line
          x1={origin}
          y1={origin}
          x2={toPx(proj.x)}
          y2={toPx(-proj.y)}
          stroke="var(--accent-2)"
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.6}
        />

        {/* vector a (fixed) */}
        <line x1={origin} y1={origin} x2={toPx(a.x)} y2={toPx(-a.y)} stroke="var(--accent)" strokeWidth={3} strokeLinecap="round" />
        {/* vector b (draggable) */}
        <line x1={origin} y1={origin} x2={toPx(b.x)} y2={toPx(-b.y)} stroke="var(--accent-2)" strokeWidth={3} strokeLinecap="round" />
        <circle
          cx={toPx(b.x)}
          cy={toPx(-b.y)}
          r={9}
          fill="var(--background)"
          stroke="var(--accent-2)"
          strokeWidth={2}
          className="cursor-grab active:cursor-grabbing"
        />
      </svg>

      <div className="flex flex-1 flex-col gap-3 text-sm">
        <div className="flex flex-wrap gap-2">
          <Pill tone="accent">a = ({a.x}, {a.y})</Pill>
          <Pill className="bg-accent-2-soft text-accent-2">b = ({b.x.toFixed(1)}, {b.y.toFixed(1)})</Pill>
          <Pill>a·b = {dot.toFixed(2)}</Pill>
          <Pill>θ = {angleDeg.toFixed(0)}°</Pill>
        </div>
        <p className="text-muted">
          Drag <span className="text-accent-2">vector b</span>. The teal segment is b&apos;s projection onto{" "}
          <span className="text-accent">vector a</span> — its length shrinks toward zero as the angle between them
          approaches 90°, exactly when the dot product hits zero.
        </p>
      </div>
    </div>
  );
}
