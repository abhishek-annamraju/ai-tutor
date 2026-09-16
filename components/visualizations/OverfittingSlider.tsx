"use client";

import { useMemo, useState } from "react";
import { scaleToPx, clamp, polyfit, evalPoly, meanSquaredError } from "@/lib/viz-utils";
import { Slider } from "@/components/ui/Slider";
import { Pill } from "@/components/ui/Card";

const SIZE = 320;
const X_MIN = -0.5;
const X_MAX = 10.5;
const Y_MIN = -4;
const Y_MAX = 14;

const trueFn = (x: number) => 3 * Math.sin(x * 0.8) + 5;

const TRAIN_XS = [0.5, 1.2, 2, 2.8, 3.5, 4.3, 5, 5.8, 6.5, 7.3, 8, 9];
const TRAIN_NOISE = [0.3, -0.4, 0.5, -0.2, 0.6, -0.5, 0.2, -0.3, 0.4, -0.6, 0.3, -0.2];
const TRAIN_YS = TRAIN_XS.map((x, i) => trueFn(x) + TRAIN_NOISE[i]);

const VAL_XS = [0.9, 1.8, 2.6, 3.9, 4.7, 5.5, 6.9, 7.8, 8.6, 9.5];
const VAL_NOISE = [-0.5, 0.4, -0.3, 0.5, -0.4, 0.3, -0.5, 0.4, -0.3, 0.5];
const VAL_YS = VAL_XS.map((x, i) => trueFn(x) + VAL_NOISE[i]);

const toPxX = (x: number) => scaleToPx(x, X_MIN, X_MAX, 10, SIZE - 10);
const toPxY = (y: number) => scaleToPx(clamp(y, Y_MIN, Y_MAX), Y_MAX, Y_MIN, 10, SIZE - 10);

export default function OverfittingSlider() {
  const [degree, setDegree] = useState(1);

  const coeffs = useMemo(() => polyfit(TRAIN_XS, TRAIN_YS, degree), [degree]);
  const trainMse = meanSquaredError(TRAIN_XS, TRAIN_YS, coeffs);
  const valMse = meanSquaredError(VAL_XS, VAL_YS, coeffs);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = X_MIN + (i / 120) * (X_MAX - X_MIN);
      pts.push(`${i === 0 ? "M" : "L"} ${toPxX(x)} ${toPxY(evalPoly(coeffs, x))}`);
    }
    return pts.join(" ");
  }, [coeffs]);

  const overfitting = degree >= 6 && valMse > trainMse * 2.5;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-8">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[440px] rounded-xl border border-border bg-background">
        <path d={curvePath} fill="none" stroke="var(--accent-2)" strokeWidth={2.5} />
        {TRAIN_XS.map((x, i) => (
          <circle key={`t${i}`} cx={toPxX(x)} cy={toPxY(TRAIN_YS[i])} r={5} fill="var(--accent)" />
        ))}
        {VAL_XS.map((x, i) => (
          <circle key={`v${i}`} cx={toPxX(x)} cy={toPxY(VAL_YS[i])} r={4} fill="none" stroke="var(--warning)" strokeWidth={2} />
        ))}
      </svg>

      <div className="flex flex-1 flex-col gap-4 text-sm">
        <Slider label="polynomial degree" value={degree} min={1} max={9} step={1} onChange={setDegree} />
        <div className="flex flex-wrap gap-2">
          <Pill tone="accent">train MSE = {trainMse.toFixed(2)}</Pill>
          <Pill tone={overfitting ? "danger" : "warning"}>val MSE = {valMse.toFixed(2)}</Pill>
        </div>
        <p className="text-muted">
          Solid dots are training data, hollow amber circles are held-out validation data. As degree rises, the curve
          bends to chase every training point (train error keeps falling) — but watch validation error start rising
          again. That gap is overfitting.
        </p>
      </div>
    </div>
  );
}
