"use client";

import { useMemo, useState } from "react";
import { scaleToPx } from "@/lib/viz-utils";
import { Slider } from "@/components/ui/Slider";
import { Pill } from "@/components/ui/Card";

const SIZE = 280;

function Curve({
  fn,
  x,
  xMin,
  xMax,
  yMax,
  color,
}: {
  fn: (x: number) => number;
  x: number;
  xMin: number;
  xMax: number;
  yMax: number;
  color: string;
}) {
  const toPxX = (v: number) => scaleToPx(v, xMin, xMax, 10, SIZE - 10);
  const toPxY = (v: number) => scaleToPx(v, yMax, 0, 10, SIZE - 10);
  const path = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const xv = xMin + (i / 80) * (xMax - xMin);
      pts.push(`${i === 0 ? "M" : "L"} ${toPxX(xv)} ${toPxY(Math.min(fn(xv), yMax))}`);
    }
    return pts.join(" ");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xMin, xMax, yMax]);

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[260px] rounded-xl border border-border bg-background">
      <line x1={0} y1={toPxY(0)} x2={SIZE} y2={toPxY(0)} stroke="var(--border)" strokeWidth={1} />
      <path d={path} fill="none" stroke="var(--muted)" strokeWidth={2} />
      <circle cx={toPxX(x)} cy={toPxY(Math.min(fn(x), yMax))} r={7} fill={color} stroke="var(--background)" strokeWidth={2} />
    </svg>
  );
}

export default function LossLandscape() {
  const trueValue = 6;
  const [pred, setPred] = useState(3);
  const mse = (pred - trueValue) ** 2;

  const [prob, setProb] = useState(0.4);
  const crossEntropy = -Math.log(prob);

  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <div className="flex flex-col items-center gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">Squared Error (regression)</p>
        <Curve fn={(p) => (p - trueValue) ** 2} x={pred} xMin={0} xMax={10} yMax={40} color="var(--accent)" />
        <Slider label="prediction" value={pred} min={0} max={10} step={0.2} onChange={setPred} />
        <div className="flex flex-wrap justify-center gap-2">
          <Pill>true = {trueValue}</Pill>
          <Pill tone="accent">(pred − true)² = {mse.toFixed(1)}</Pill>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">Cross-Entropy (classification)</p>
        <Curve fn={(p) => -Math.log(Math.max(p, 0.02))} x={prob} xMin={0.02} xMax={1} yMax={4} color="var(--accent-2)" />
        <Slider
          label="predicted probability of true class"
          value={prob}
          min={0.02}
          max={0.98}
          step={0.02}
          onChange={setProb}
          accent="accent-2"
        />
        <div className="flex flex-wrap justify-center gap-2">
          <Pill className="bg-accent-2-soft text-accent-2">−log(p) = {crossEntropy.toFixed(2)}</Pill>
        </div>
      </div>

      <p className="col-span-full text-sm text-muted">
        Notice the shapes: squared error grows steadily as predictions drift from the truth. Cross-entropy explodes
        toward infinity as a confident prediction (p → 0) turns out to be dead wrong — it punishes confident mistakes
        far more harshly.
      </p>
    </div>
  );
}
