"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { layoutLayers, clamp } from "@/lib/viz-utils";
import { Slider } from "@/components/ui/Slider";
import { Button } from "@/components/ui/Button";

const WIDTH = 340;
const HEIGHT = 260;
const LAYER_SIZES = [3, 4, 2];

// Fixed, hand-picked weights so the network does something sensible & reproducible.
const W1 = [
  [0.8, -0.5, 0.3],
  [-0.4, 0.9, 0.2],
  [0.5, 0.5, -0.6],
  [-0.3, -0.2, 0.7],
];
const B1 = [0.1, -0.2, 0.0, 0.2];
const W2 = [
  [0.6, -0.3, 0.5, 0.4],
  [-0.5, 0.7, -0.2, 0.3],
];
const B2 = [0.0, 0.1];

const relu = (x: number) => Math.max(0, x);
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

function forward(inputs: number[]) {
  const hidden = W1.map((row, i) => relu(row.reduce((s, w, j) => s + w * inputs[j], B1[i])));
  const output = W2.map((row, i) => sigmoid(row.reduce((s, w, j) => s + w * hidden[j], B2[i])));
  return { hidden, output };
}

export default function NeuralNetActivations() {
  const [inputs, setInputs] = useState([0.6, -0.3, 0.4]);
  const [revealLayer, setRevealLayer] = useState(2);
  const [running, setRunning] = useState(false);

  const { hidden, output } = forward(inputs);
  const layers = [inputs, hidden, output];
  const positions = layoutLayers(LAYER_SIZES, WIDTH, HEIGHT);

  function run() {
    setRunning(true);
    setRevealLayer(0);
    setTimeout(() => setRevealLayer(1), 400);
    setTimeout(() => setRevealLayer(2), 800);
    setTimeout(() => setRunning(false), 900);
  }

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-8">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full max-w-[480px] rounded-xl border border-border bg-background">
        {positions.slice(0, -1).map((layer, li) =>
          layer.map((from, fi) =>
            positions[li + 1].map((to, ti) => {
              const weight = li === 0 ? W1[ti][fi] : W2[ti][fi];
              const active = revealLayer > li;
              return (
                <line
                  key={`${li}-${fi}-${ti}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={weight > 0 ? "var(--accent)" : "var(--danger)"}
                  strokeWidth={Math.min(3, Math.abs(weight) * 2)}
                  opacity={active ? clamp(Math.abs(weight), 0.15, 0.6) : 0.08}
                />
              );
            })
          )
        )}

        {positions.map((layer, li) =>
          layer.map((pos, ni) => {
            const value = layers[li][ni];
            const intensity = li === 0 ? Math.abs(value) : value;
            const visible = revealLayer >= li;
            return (
              <motion.circle
                key={`${li}-${ni}`}
                cx={pos.x}
                cy={pos.y}
                r={14}
                fill="var(--surface-2)"
                stroke="var(--accent)"
                strokeWidth={2}
                animate={{ opacity: visible ? 1 : 0.25, scale: visible ? 1 : 0.85 }}
                style={{
                  filter: visible ? `drop-shadow(0 0 ${6 * clamp(intensity, 0, 1)}px var(--accent))` : undefined,
                }}
              />
            );
          })
        )}

        {positions.map((layer, li) =>
          layer.map((pos, ni) => (
            <text key={`t${li}-${ni}`} x={pos.x} y={pos.y + 4} textAnchor="middle" fontSize={9} fill="var(--foreground)" className="font-mono pointer-events-none">
              {layers[li][ni].toFixed(2)}
            </text>
          ))
        )}
      </svg>

      <div className="flex flex-1 flex-col gap-4 text-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">Input values</p>
        {inputs.map((v, i) => (
          <Slider
            key={i}
            label={`x${i + 1}`}
            value={v}
            min={-1}
            max={1}
            step={0.1}
            onChange={(nv) => setInputs((prev) => prev.map((p, idx) => (idx === i ? nv : p)))}
          />
        ))}
        <Button onClick={run} disabled={running}>
          {running ? "Running…" : "Run forward pass"}
        </Button>
        <p className="text-muted">
          Each hidden neuron applies ReLU (negative sums become exactly 0 — notice how that clips some neurons off
          entirely). The output layer uses sigmoid, squashing values into a 0–1 range.
        </p>
      </div>
    </div>
  );
}
