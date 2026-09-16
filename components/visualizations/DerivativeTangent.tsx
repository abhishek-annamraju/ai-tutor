"use client";

import { useMemo, useState } from "react";
import { scaleToPx } from "@/lib/viz-utils";
import { Slider } from "@/components/ui/Slider";
import { Pill } from "@/components/ui/Card";

const SIZE = 320;
const X_MIN = -4;
const X_MAX = 4;
const Y_MIN = -4;
const Y_MAX = 8;

const f = (x: number) => 0.15 * x ** 3 - x + 2;
const fPrime = (x: number) => 0.45 * x ** 2 - 1;

const toPxX = (x: number) => scaleToPx(x, X_MIN, X_MAX, 10, SIZE - 10);
const toPxY = (y: number) => scaleToPx(y, Y_MAX, Y_MIN, 10, SIZE - 10);

export default function DerivativeTangent() {
  const [x, setX] = useState(-2);

  const curvePath = useMemo(() => {
    const points: string[] = [];
    for (let px = 0; px <= 100; px++) {
      const xv = X_MIN + (px / 100) * (X_MAX - X_MIN);
      points.push(`${px === 0 ? "M" : "L"} ${toPxX(xv)} ${toPxY(f(xv))}`);
    }
    return points.join(" ");
  }, []);

  const slope = fPrime(x);
  const y = f(x);
  const dx = 1.4;
  const tangentX1 = x - dx;
  const tangentX2 = x + dx;
  const tangentY1 = y - slope * dx;
  const tangentY2 = y + slope * dx;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-8">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[440px] rounded-xl border border-border bg-background">
        <line x1={0} y1={toPxY(0)} x2={SIZE} y2={toPxY(0)} stroke="var(--border)" strokeWidth={1} />
        <line x1={toPxX(0)} y1={0} x2={toPxX(0)} y2={SIZE} stroke="var(--border)" strokeWidth={1} />

        <path d={curvePath} fill="none" stroke="var(--muted)" strokeWidth={2} />

        <line
          x1={toPxX(tangentX1)}
          y1={toPxY(tangentY1)}
          x2={toPxX(tangentX2)}
          y2={toPxY(tangentY2)}
          stroke="var(--accent-2)"
          strokeWidth={3}
          strokeLinecap="round"
        />
        <circle cx={toPxX(x)} cy={toPxY(y)} r={7} fill="var(--accent)" stroke="var(--background)" strokeWidth={2} />
      </svg>

      <div className="flex flex-1 flex-col gap-4 text-sm">
        <Slider label="x" value={x} min={X_MIN} max={X_MAX} step={0.1} onChange={setX} />
        <div className="flex flex-wrap gap-2">
          <Pill tone="accent">f({x.toFixed(1)}) = {y.toFixed(2)}</Pill>
          <Pill className="bg-accent-2-soft text-accent-2">f&apos;({x.toFixed(1)}) = {slope.toFixed(2)}</Pill>
        </div>
        <p className="text-muted">
          The teal line is the tangent — its slope <em>is</em> the derivative at this point. Where the tangent is flat
          (slope ≈ 0), the curve is momentarily neither rising nor falling: a local max or min.
        </p>
      </div>
    </div>
  );
}
