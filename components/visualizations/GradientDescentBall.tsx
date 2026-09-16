"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { scaleToPx, clamp } from "@/lib/viz-utils";
import { Slider } from "@/components/ui/Slider";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Card";

const SIZE = 320;
const W_MIN = -2;
const W_MAX = 8;
const LOSS_MAX = 26;
const MINIMUM = 3;

const loss = (w: number) => (w - MINIMUM) ** 2 + 1;
const gradient = (w: number) => 2 * (w - MINIMUM);

const toPxX = (w: number) => scaleToPx(w, W_MIN, W_MAX, 12, SIZE - 12);
const toPxY = (l: number) => scaleToPx(clamp(l, 0, LOSS_MAX), LOSS_MAX, 0, 12, SIZE - 12);

const START = -1;

export default function GradientDescentBall() {
  const [lr, setLr] = useState(0.1);
  const [w, setW] = useState(START);
  const [history, setHistory] = useState<number[]>([START]);
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const diverged = Math.abs(w) > 40;
  const converged = Math.abs(gradient(w)) < 0.02;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const wv = W_MIN + (i / 100) * (W_MAX - W_MIN);
      pts.push(`${i === 0 ? "M" : "L"} ${toPxX(wv)} ${toPxY(loss(wv))}`);
    }
    return pts.join(" ");
  }, []);

  function step() {
    setW((prev) => {
      const next = prev - lr * gradient(prev);
      setHistory((h) => [...h.slice(-11), next]);
      return next;
    });
  }

  const isActive = running && !diverged && !converged;

  useEffect(() => {
    if (!isActive) return;
    timer.current = setInterval(step, 350);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, lr, w]);

  function reset() {
    setRunning(false);
    setW(START);
    setHistory([START]);
  }

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-8">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[440px] rounded-xl border border-border bg-background">
        <path d={curvePath} fill="none" stroke="var(--muted)" strokeWidth={2} />

        {history.map((h, i) => (
          <circle
            key={i}
            cx={toPxX(clamp(h, W_MIN, W_MAX))}
            cy={toPxY(loss(clamp(h, W_MIN, W_MAX)))}
            r={4}
            fill="var(--accent)"
            opacity={((i + 1) / history.length) * 0.35}
          />
        ))}

        <circle
          cx={toPxX(clamp(w, W_MIN, W_MAX))}
          cy={toPxY(loss(clamp(w, W_MIN, W_MAX)))}
          r={9}
          fill={diverged ? "var(--danger)" : "var(--accent)"}
          stroke="var(--background)"
          strokeWidth={2}
          style={{ transition: "cx 0.3s ease, cy 0.3s ease" }}
        />
      </svg>

      <div className="flex flex-1 flex-col gap-4 text-sm">
        <Slider label="learning rate" value={lr} min={0.01} max={1.05} step={0.01} onChange={setLr} />
        <div className="flex flex-wrap gap-2">
          <Button onClick={step} variant="secondary" disabled={isActive}>
            Step
          </Button>
          <Button onClick={() => setRunning((r) => !r)} disabled={diverged || converged}>
            {isActive ? "Pause" : "Run"}
          </Button>
          <Button onClick={reset} variant="ghost">
            Reset
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Pill tone="accent">w = {w.toFixed(2)}</Pill>
          <Pill>loss = {loss(clamp(w, -60, 60)).toFixed(2)}</Pill>
          <Pill>steps = {history.length - 1}</Pill>
          {diverged && <Pill tone="danger">diverging — learning rate too high</Pill>}
          {converged && !diverged && <Pill tone="success">converged</Pill>}
        </div>
        <p className="text-muted">
          The true minimum sits at w = {MINIMUM}. Push the learning rate above ~1.0 and watch the ball overshoot
          further each step instead of settling — that&apos;s divergence, the most common reason a model&apos;s
          training loss explodes instead of decreasing.
        </p>
      </div>
    </div>
  );
}
