"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { layoutLayers } from "@/lib/viz-utils";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Card";

const WIDTH = 340;
const HEIGHT = 240;
const LAYER_SIZES = [2, 3, 1];

const X = [0.7, -0.4];
const Y_TRUE = 1;

const W1 = [
  [0.6, -0.3],
  [0.4, 0.5],
  [-0.5, 0.6],
];
const B1 = [0.1, -0.1, 0.2];
const W2 = [0.7, -0.4, 0.5];
const B2 = 0.0;

const relu = (x: number) => Math.max(0, x);
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

function computePass() {
  const z1 = W1.map((row, i) => row.reduce((s, w, j) => s + w * X[j], B1[i]));
  const h = z1.map(relu);
  const zOut = W2.reduce((s, w, j) => s + w * h[j], B2);
  const out = sigmoid(zOut);
  const loss = -(Y_TRUE * Math.log(out + 1e-9) + (1 - Y_TRUE) * Math.log(1 - out + 1e-9));

  const dOut = out - Y_TRUE; // dL/dzOut for sigmoid+BCE
  const dW2 = h.map((hv) => dOut * hv);
  const dH = W2.map((w) => dOut * w);
  const dZ1 = dH.map((d, i) => d * (z1[i] > 0 ? 1 : 0));

  return { z1, h, out, loss, dOut, dW2, dH, dZ1 };
}

export default function BackpropFlow() {
  const { h, out, loss, dOut, dZ1 } = computePass();
  const [phase, setPhase] = useState(0); // 0 idle, 1 output grad, 2 hidden grad, 3 input reached
  const [running, setRunning] = useState(false);

  const positions = layoutLayers(LAYER_SIZES, WIDTH, HEIGHT);
  const layerValues = [X, h, [out]];
  const gradByLayer = [dZ1, [dOut]]; // gradients flowing into layer 0 (hidden) and layer 1 (output) edges

  function run() {
    setRunning(true);
    setPhase(1);
    setTimeout(() => setPhase(2), 500);
    setTimeout(() => setPhase(3), 1000);
    setTimeout(() => setRunning(false), 1100);
  }

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-8">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full max-w-[360px] rounded-xl border border-border bg-background">
        {positions.slice(0, -1).map((layer, li) =>
          layer.map((from, fi) =>
            positions[li + 1].map((to, ti) => {
              // li=0: input->hidden edges use W1; li=1: hidden->output edges use W2
              const grad = li === 0 ? gradByLayer[0][ti] : gradByLayer[1][0];
              const backwardActive = li === 0 ? phase >= 2 : phase >= 1;
              return (
                <line
                  key={`${li}-${fi}-${ti}`}
                  x1={to.x}
                  y1={to.y}
                  x2={from.x}
                  y2={from.y}
                  stroke="var(--danger)"
                  strokeWidth={backwardActive ? Math.min(4, 1 + Math.abs(grad) * 6) : 1}
                  opacity={backwardActive ? 0.7 : 0.15}
                />
              );
            })
          )
        )}

        {positions.map((layer, li) =>
          layer.map((pos, ni) => {
            const active = li === 2 ? phase >= 1 : li === 1 ? phase >= 2 : phase >= 3;
            return (
              <motion.circle
                key={`${li}-${ni}`}
                cx={pos.x}
                cy={pos.y}
                r={15}
                fill="var(--surface-2)"
                stroke={active ? "var(--danger)" : "var(--border)"}
                strokeWidth={2}
                animate={{ scale: active ? 1.08 : 1 }}
              />
            );
          })
        )}

        {positions.map((layer, li) =>
          layer.map((pos, ni) => (
            <text key={`t${li}-${ni}`} x={pos.x} y={pos.y + 4} textAnchor="middle" fontSize={9} fill="var(--foreground)" className="font-mono pointer-events-none">
              {layerValues[li][ni].toFixed(2)}
            </text>
          ))
        )}
      </svg>

      <div className="flex flex-1 flex-col gap-4 text-sm">
        <Button onClick={run} disabled={running}>
          {running ? "Propagating…" : "Run backward pass"}
        </Button>
        <div className="flex flex-wrap gap-2">
          <Pill tone="danger">loss = {loss.toFixed(3)}</Pill>
          <Pill>output = {out.toFixed(3)} (target {Y_TRUE})</Pill>
        </div>
        <p className="text-muted">
          Red edges carry the gradient backward. Watch their thickness: the signal into the output layer starts
          strong, then gets multiplied by each layer&apos;s local derivative on the way back — this is exactly why
          very deep networks can suffer from gradients shrinking to almost nothing by the time they reach the
          earliest layers.
        </p>
      </div>
    </div>
  );
}
