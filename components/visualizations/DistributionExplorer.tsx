"use client";

import { useMemo, useState } from "react";
import { scaleToPx } from "@/lib/viz-utils";
import { Slider } from "@/components/ui/Slider";
import { Pill } from "@/components/ui/Card";

const SIZE = 320;
const X_MIN = -6;
const X_MAX = 6;
const Y_MAX = 1.4;

const toPxX = (x: number) => scaleToPx(x, X_MIN, X_MAX, 10, SIZE - 10);
const toPxY = (y: number) => scaleToPx(y, Y_MAX, 0, 10, SIZE - 10);

function pdf(x: number, mean: number, std: number) {
  return Math.exp(-0.5 * ((x - mean) / std) ** 2) / (std * Math.sqrt(2 * Math.PI));
}

export default function DistributionExplorer() {
  const [mean, setMean] = useState(0);
  const [std, setStd] = useState(1);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = X_MIN + (i / 120) * (X_MAX - X_MIN);
      pts.push(`${i === 0 ? "M" : "L"} ${toPxX(x)} ${toPxY(pdf(x, mean, std))}`);
    }
    return pts.join(" ");
  }, [mean, std]);

  const bandPath = useMemo(() => {
    const lo = mean - std;
    const hi = mean + std;
    const pts: string[] = [`M ${toPxX(lo)} ${toPxY(0)}`];
    for (let i = 0; i <= 40; i++) {
      const x = lo + (i / 40) * (hi - lo);
      pts.push(`L ${toPxX(x)} ${toPxY(pdf(x, mean, std))}`);
    }
    pts.push(`L ${toPxX(hi)} ${toPxY(0)} Z`);
    return pts.join(" ");
  }, [mean, std]);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-8">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[320px] rounded-xl border border-border bg-background">
        <line x1={0} y1={toPxY(0)} x2={SIZE} y2={toPxY(0)} stroke="var(--border)" strokeWidth={1} />
        <path d={bandPath} fill="var(--accent-soft)" />
        <path d={curvePath} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
        <line
          x1={toPxX(mean)}
          y1={toPxY(0)}
          x2={toPxX(mean)}
          y2={toPxY(pdf(mean, mean, std))}
          stroke="var(--accent-2)"
          strokeWidth={2}
          strokeDasharray="4 3"
        />
      </svg>

      <div className="flex flex-1 flex-col gap-4 text-sm">
        <Slider label="mean (μ)" value={mean} min={-4} max={4} step={0.1} onChange={setMean} />
        <Slider label="std dev (σ)" value={std} min={0.3} max={3} step={0.1} onChange={setStd} accent="accent-2" />
        <div className="flex flex-wrap gap-2">
          <Pill tone="accent">shaded = μ ± 1σ (~68% of outcomes)</Pill>
        </div>
        <p className="text-muted">
          A smaller σ means outcomes cluster tightly around the mean — the model (or process) is confident and
          predictable. A larger σ spreads probability across a wide range — more uncertainty.
        </p>
      </div>
    </div>
  );
}
