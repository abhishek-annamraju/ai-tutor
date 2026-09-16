"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { clamp, pxToScale, scaleToPx } from "@/lib/viz-utils";
import { Pill } from "@/components/ui/Card";

const SIZE = 320;
const DOMAIN = 5;
const toPx = (v: number) => scaleToPx(v, -DOMAIN, DOMAIN, 0, SIZE);
const toVal = (px: number) => pxToScale(px, -DOMAIN, DOMAIN, 0, SIZE);

export default function VectorPlayground() {
  const [x, setX] = useState(3);
  const [y, setY] = useState(2);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const magnitude = Math.sqrt(x * x + y * y);
  const angleDeg = (Math.atan2(-y, x) * 180) / Math.PI;

  function updateFromPointer(clientX: number, clientY: number) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((clientX - rect.left) / rect.width) * SIZE;
    const py = ((clientY - rect.top) / rect.height) * SIZE;
    setX(clamp(Math.round(toVal(px) * 10) / 10, -DOMAIN, DOMAIN));
    setY(clamp(Math.round(-toVal(py) * 10) / 10, -DOMAIN, DOMAIN));
  }

  const cx = toPx(x);
  const cy = toPx(-y);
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
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => dragging.current && updateFromPointer(e.clientX, e.clientY)}
        onPointerUp={() => (dragging.current = false)}
      >
        {Array.from({ length: 11 }, (_, i) => i - 5).map((g) => (
          <g key={g} stroke="var(--border)" strokeWidth={g === 0 ? 1.5 : 0.5}>
            <line x1={toPx(g)} y1={0} x2={toPx(g)} y2={SIZE} />
            <line x1={0} y1={toPx(g)} x2={SIZE} y2={toPx(g)} />
          </g>
        ))}

        <line
          x1={origin}
          y1={origin}
          x2={cx}
          y2={cy}
          stroke="var(--accent)"
          strokeWidth={3}
          strokeLinecap="round"
        />
        <polygon points={arrowheadPoints(origin, origin, cx, cy)} fill="var(--accent)" />
        <motion.circle
          cx={cx}
          cy={cy}
          whileHover={{ scale: 1.15 }}
          r={9}
          fill="var(--background)"
          stroke="var(--accent)"
          strokeWidth={2}
          className="cursor-grab active:cursor-grabbing"
        />
      </svg>

      <div className="flex flex-1 flex-col gap-3 text-sm">
        <div className="flex flex-wrap gap-2">
          <Pill tone="accent">x = {x.toFixed(1)}</Pill>
          <Pill tone="accent">y = {y.toFixed(1)}</Pill>
          <Pill>‖v‖ = {magnitude.toFixed(2)}</Pill>
          <Pill>θ = {angleDeg.toFixed(0)}°</Pill>
        </div>
        <p className="text-muted">
          Drag the arrowhead. The vector is <span className="font-mono text-foreground">({x.toFixed(1)}, {y.toFixed(1)})</span> —
          its length (magnitude) is <span className="font-mono text-foreground">√(x²+y²) = {magnitude.toFixed(2)}</span>.
        </p>
      </div>
    </div>
  );
}

function arrowheadPoints(x1: number, y1: number, x2: number, y2: number): string {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const size = 9;
  const p1 = { x: x2, y: y2 };
  const p2 = {
    x: x2 - size * Math.cos(angle - Math.PI / 7),
    y: y2 - size * Math.sin(angle - Math.PI / 7),
  };
  const p3 = {
    x: x2 - size * Math.cos(angle + Math.PI / 7),
    y: y2 - size * Math.sin(angle + Math.PI / 7),
  };
  return `${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`;
}
