"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Slider } from "@/components/ui/Slider";
import { Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const PRESETS: Record<string, [number, number, number, number]> = {
  Identity: [1, 0, 0, 1],
  "Rotate 90°": [0, -1, 1, 0],
  "Scale 2x": [2, 0, 0, 2],
  Shear: [1, 0.6, 0, 1],
};

export default function MatrixMultiplier() {
  const [[a, b, c, d], setMatrix] = useState<[number, number, number, number]>([1, 0.5, -0.5, 1]);
  const [vx, setVx] = useState(2);
  const [vy, setVy] = useState(1);
  const [step, setStep] = useState(0);

  const outX = a * vx + b * vy;
  const outY = c * vx + d * vy;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {Object.entries(PRESETS).map(([name, m]) => (
          <Button key={name} variant="secondary" className="text-xs" onClick={() => setMatrix(m)}>
            {name}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Matrix W</p>
          <MatrixGrid a={a} b={b} c={c} d={d} onChange={setMatrix} highlightRow={step === 1 ? 0 : step === 2 ? 1 : null} />
        </div>
        <div className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Input vector v</p>
          <Slider label="x" value={vx} min={-3} max={3} step={0.5} onChange={setVx} />
          <Slider label="y" value={vy} min={-3} max={3} step={0.5} onChange={setVy} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button
          onClick={() => setStep((s) => (s + 1) % 3)}
        >
          {step === 0 ? "Step through Wv" : step === 1 ? "Compute row 2" : "Reset"}
        </Button>
        <Pill tone="accent">Wv = ({outX.toFixed(2)}, {outY.toFixed(2)})</Pill>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className="rounded-xl border border-border bg-background/60 p-4 font-mono text-sm"
        >
          {step === 0 && <span className="text-muted">Press the button to compute each output coordinate, one row at a time.</span>}
          {step === 1 && (
            <span>
              row 1 · v &nbsp;=&nbsp; ({a.toFixed(1)})({vx}) + ({b.toFixed(1)})({vy}) &nbsp;=&nbsp;{" "}
              <span className="text-accent">{outX.toFixed(2)}</span>
            </span>
          )}
          {step === 2 && (
            <span>
              row 2 · v &nbsp;=&nbsp; ({c.toFixed(1)})({vx}) + ({d.toFixed(1)})({vy}) &nbsp;=&nbsp;{" "}
              <span className="text-accent-2">{outY.toFixed(2)}</span>
            </span>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function MatrixGrid({
  a,
  b,
  c,
  d,
  onChange,
  highlightRow,
}: {
  a: number;
  b: number;
  c: number;
  d: number;
  onChange: (m: [number, number, number, number]) => void;
  highlightRow: number | null;
}) {
  const cells: [number, (v: number) => void][] = [
    [a, (v) => onChange([v, b, c, d])],
    [b, (v) => onChange([a, v, c, d])],
    [c, (v) => onChange([a, b, v, d])],
    [d, (v) => onChange([a, b, c, v])],
  ];
  return (
    <div className="grid w-fit grid-cols-2 gap-1.5 rounded-xl border border-border bg-background/60 p-3">
      {cells.map(([val, setVal], i) => (
        <motion.input
          key={i}
          animate={{
            backgroundColor:
              highlightRow === Math.floor(i / 2) ? "var(--accent-soft)" : "var(--surface-2)",
          }}
          type="number"
          step={0.5}
          value={val}
          onChange={(e) => setVal(Number(e.target.value))}
          className="size-16 rounded-lg text-center font-mono text-sm outline-none focus:ring-2 focus:ring-accent"
        />
      ))}
    </div>
  );
}
