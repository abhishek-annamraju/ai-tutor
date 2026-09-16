"use client";

import { useEffect, useRef, useState } from "react";
import { scaleToPx } from "@/lib/viz-utils";
import { Slider } from "@/components/ui/Slider";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Card";

const SIZE = 320;
const DOMAIN = 5;
const toPx = (v: number) => scaleToPx(v, -DOMAIN, DOMAIN, 10, SIZE - 10);

const POINTS: { x: number; y: number; label: 0 | 1 }[] = [
  { x: -3, y: -2, label: 0 },
  { x: -2, y: -3, label: 0 },
  { x: -3.5, y: 0.5, label: 0 },
  { x: -1, y: -2.5, label: 0 },
  { x: -2, y: -0.5, label: 0 },
  { x: -0.5, y: -3.5, label: 0 },
  { x: 2, y: 1, label: 1 },
  { x: 3, y: 2, label: 1 },
  { x: 1, y: 3, label: 1 },
  { x: 2.5, y: 3, label: 1 },
  { x: 3.5, y: 0, label: 1 },
  { x: 0.5, y: 2, label: 1 },
];

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

function gradients(w1: number, w2: number, bias: number) {
  let g1 = 0;
  let g2 = 0;
  let gb = 0;
  for (const p of POINTS) {
    const err = sigmoid(w1 * p.x + w2 * p.y + bias) - p.label;
    g1 += err * p.x;
    g2 += err * p.y;
    gb += err;
  }
  const n = POINTS.length;
  return { g1: g1 / n, g2: g2 / n, gb: gb / n };
}

export default function ClassificationBoundary() {
  const [{ w1, w2, bias }, setWeights] = useState({ w1: 1, w2: 1, bias: 0 });
  const [fitting, setFitting] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!fitting) return;
    let steps = 0;
    timer.current = setInterval(() => {
      setWeights((prev) => {
        const { g1, g2, gb } = gradients(prev.w1, prev.w2, prev.bias);
        return { w1: prev.w1 - 0.3 * g1, w2: prev.w2 - 0.3 * g2, bias: prev.bias - 0.3 * gb };
      });
      steps += 1;
      if (steps >= 50) setFitting(false);
    }, 60);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [fitting]);

  const misclassified = POINTS.filter((p) => (sigmoid(w1 * p.x + w2 * p.y + bias) >= 0.5 ? 1 : 0) !== p.label).length;

  // boundary line: w1*x + w2*y + bias = 0
  const lineY = (x: number) => (w2 !== 0 ? -(w1 * x + bias) / w2 : 0);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-8">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[440px] rounded-xl border border-border bg-background">
        <line x1={toPx(-DOMAIN)} y1={toPx(lineY(-DOMAIN))} x2={toPx(DOMAIN)} y2={toPx(lineY(DOMAIN))} stroke="var(--accent-2)" strokeWidth={2.5} />
        {POINTS.map((p, i) => {
          const correct = (sigmoid(w1 * p.x + w2 * p.y + bias) >= 0.5 ? 1 : 0) === p.label;
          return (
            <circle
              key={i}
              cx={toPx(p.x)}
              cy={toPx(-p.y)}
              r={6}
              fill={p.label === 0 ? "var(--accent)" : "var(--warning)"}
              stroke={correct ? "transparent" : "var(--danger)"}
              strokeWidth={2}
            />
          );
        })}
      </svg>

      <div className="flex flex-1 flex-col gap-4 text-sm">
        <Slider label="w1" value={w1} min={-3} max={3} step={0.1} onChange={(v) => !fitting && setWeights((p) => ({ ...p, w1: v }))} />
        <Slider label="w2" value={w2} min={-3} max={3} step={0.1} onChange={(v) => !fitting && setWeights((p) => ({ ...p, w2: v }))} />
        <Slider label="bias" value={bias} min={-5} max={5} step={0.1} onChange={(v) => !fitting && setWeights((p) => ({ ...p, bias: v }))} accent="accent-2" />
        <Button onClick={() => setFitting((f) => !f)}>{fitting ? "Fitting…" : "Fit automatically"}</Button>
        <div className="flex flex-wrap gap-2">
          <Pill tone={misclassified === 0 ? "success" : "warning"}>{misclassified} misclassified</Pill>
        </div>
        <p className="text-muted">
          Points outlined in red are on the wrong side of the boundary. Drag the sliders (or let it fit itself) until
          the teal line separates the two colors as cleanly as possible.
        </p>
      </div>
    </div>
  );
}
