"use client";

import { useEffect, useRef, useState } from "react";
import { scaleToPx } from "@/lib/viz-utils";
import { Slider } from "@/components/ui/Slider";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Card";

const SIZE = 320;
const X_MIN = -1;
const X_MAX = 11;
const Y_MIN = 0;
const Y_MAX = 27;

const XS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const NOISE = [1.2, -0.8, 0.5, -1.5, 2.0, -0.3, 1.0, -2.2, 0.8, -1.0, 1.5];
const YS = XS.map((x, i) => 2 * x + 3 + NOISE[i]);

const toPxX = (x: number) => scaleToPx(x, X_MIN, X_MAX, 10, SIZE - 10);
const toPxY = (y: number) => scaleToPx(y, Y_MAX, Y_MIN, 10, SIZE - 10);

function mse(a: number, b: number) {
  const errs = XS.map((x, i) => (a * x + b - YS[i]) ** 2);
  return errs.reduce((s, e) => s + e, 0) / XS.length;
}

function gradients(a: number, b: number) {
  const n = XS.length;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const err = a * XS[i] + b - YS[i];
    da += err * XS[i];
    db += err;
  }
  return { da: (2 * da) / n, db: (2 * db) / n };
}

export default function LinearRegressionFit() {
  const [{ a, b }, setLine] = useState({ a: 1, b: 5 });
  const [fitting, setFitting] = useState(false);
  const [, setIterations] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!fitting) return;
    timer.current = setInterval(() => {
      setLine((prev) => {
        const { da, db } = gradients(prev.a, prev.b);
        return { a: prev.a - 0.01 * da, b: prev.b - 0.05 * db };
      });
      setIterations((i) => {
        if (i >= 60) setFitting(false);
        return i + 1;
      });
    }, 60);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [fitting]);

  const currentMse = mse(a, b);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-8">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[440px] rounded-xl border border-border bg-background">
        <line x1={0} y1={toPxY(0)} x2={SIZE} y2={toPxY(0)} stroke="var(--border)" strokeWidth={1} />
        <line
          x1={toPxX(X_MIN)}
          y1={toPxY(a * X_MIN + b)}
          x2={toPxX(X_MAX)}
          y2={toPxY(a * X_MAX + b)}
          stroke="var(--accent-2)"
          strokeWidth={2.5}
        />
        {XS.map((x, i) => (
          <circle key={x} cx={toPxX(x)} cy={toPxY(YS[i])} r={5} fill="var(--accent)" />
        ))}
      </svg>

      <div className="flex flex-1 flex-col gap-4 text-sm">
        <Slider label="slope (a)" value={a} min={-1} max={4} step={0.05} onChange={(v) => !fitting && setLine((p) => ({ ...p, a: v }))} />
        <Slider label="intercept (b)" value={b} min={-5} max={20} step={0.5} onChange={(v) => !fitting && setLine((p) => ({ ...p, b: v }))} accent="accent-2" />
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => {
              setIterations(0);
              setFitting((f) => !f);
            }}
          >
            {fitting ? "Fitting…" : "Fit with gradient descent"}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setFitting(false);
              setLine({ a: 1, b: 5 });
              setIterations(0);
            }}
          >
            Reset
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Pill tone="accent">y = {a.toFixed(2)}x + {b.toFixed(2)}</Pill>
          <Pill>MSE = {currentMse.toFixed(2)}</Pill>
        </div>
        <p className="text-muted">
          Drag the sliders yourself and watch MSE change, or let gradient descent find the fit automatically — it
          should converge close to the line that generated this data: y ≈ 2x + 3.
        </p>
      </div>
    </div>
  );
}
