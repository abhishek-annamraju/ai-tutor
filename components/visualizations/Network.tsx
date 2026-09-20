"use client";

import { useMemo, useState } from "react";

/**
 * Neural-network playground — a real, tiny MLP trained by gradient descent on fixed 2D data.
 * Everything is genuinely computed: forward propagation (tanh hidden + sigmoid output), binary
 * cross-entropy loss, and backpropagation via the chain rule. Each "train" click runs real
 * full-batch gradient-descent steps; the decision boundary is a live forward pass over a grid, and
 * the loss curve is the actual loss history. `focus` tweaks emphasis (perceptron = no hidden layer,
 * graph/chain-rule focuses light up the gradient magnitudes flowing backward).
 */

type Pt = { x: number; y: number; c: 0 | 1 };
// XOR-like set (not linearly separable) — forces a hidden layer to bend the boundary.
const XOR: Pt[] = [
  { x: -1, y: -1, c: 0 }, { x: -1.2, y: -0.8, c: 0 }, { x: -0.8, y: -1.1, c: 0 },
  { x: 1, y: 1, c: 0 }, { x: 1.1, y: 0.8, c: 0 }, { x: 0.8, y: 1.2, c: 0 },
  { x: -1, y: 1, c: 1 }, { x: -1.1, y: 0.9, c: 1 }, { x: -0.9, y: 1.1, c: 1 },
  { x: 1, y: -1, c: 1 }, { x: 1.2, y: -0.9, c: 1 }, { x: 0.9, y: -1.1, c: 1 },
];
// Linearly separable set — a single perceptron suffices.
const LIN: Pt[] = [
  { x: -1.2, y: -0.6, c: 0 }, { x: -0.8, y: -1.1, c: 0 }, { x: -1, y: 0.2, c: 0 }, { x: -0.4, y: -0.9, c: 0 }, { x: -1.3, y: 0.6, c: 0 }, { x: -0.6, y: -0.2, c: 0 },
  { x: 1.2, y: 0.6, c: 1 }, { x: 0.8, y: 1.1, c: 1 }, { x: 1, y: -0.2, c: 1 }, { x: 0.4, y: 0.9, c: 1 }, { x: 1.3, y: -0.6, c: 1 }, { x: 0.6, y: 0.2, c: 1 },
];

const sig = (x: number) => 1 / (1 + Math.exp(-x));
// deterministic pseudo-random init so every learner sees the same starting network
function seeded(n: number) {
  let s = n;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return (s / 0x7fffffff) * 2 - 1;
  };
}

type Net = { W1: number[][]; b1: number[]; W2: number[]; b2: number; hidden: number };
function initNet(hidden: number): Net {
  const r = seeded(42);
  return {
    hidden,
    W1: Array.from({ length: hidden }, () => [r(), r()]),
    b1: Array.from({ length: hidden }, () => r() * 0.1),
    W2: Array.from({ length: hidden }, () => r()),
    b2: r() * 0.1,
  };
}

function forward(net: Net, x: number, y: number) {
  const z1 = net.W1.map((w, i) => w[0] * x + w[1] * y + net.b1[i]);
  const a1 = z1.map(Math.tanh);
  const z2 = net.W2.reduce((s, w, i) => s + w * a1[i], net.b2);
  return { a1, a2: sig(z2) };
}

// One full-batch gradient-descent step; returns the new net, the mean loss, and gradient magnitudes.
function step(net: Net, data: Pt[], lr: number): { net: Net; loss: number; gW1: number[][]; gW2: number[] } {
  const h = net.hidden;
  const gW1 = Array.from({ length: h }, () => [0, 0]);
  const gb1 = Array(h).fill(0);
  const gW2 = Array(h).fill(0);
  let gb2 = 0;
  let loss = 0;
  for (const p of data) {
    const { a1, a2 } = forward(net, p.x, p.y);
    const eps = 1e-7;
    loss += -(p.c * Math.log(a2 + eps) + (1 - p.c) * Math.log(1 - a2 + eps));
    const dz2 = a2 - p.c; // BCE + sigmoid → clean gradient
    for (let i = 0; i < h; i++) {
      gW2[i] += dz2 * a1[i];
      const da1 = dz2 * net.W2[i];
      const dz1 = da1 * (1 - a1[i] * a1[i]); // tanh'
      gW1[i][0] += dz1 * p.x;
      gW1[i][1] += dz1 * p.y;
      gb1[i] += dz1;
    }
    gb2 += dz2;
  }
  const n = data.length;
  const next: Net = {
    hidden: h,
    W1: net.W1.map((w, i) => [w[0] - (lr * gW1[i][0]) / n, w[1] - (lr * gW1[i][1]) / n]),
    b1: net.b1.map((b, i) => b - (lr * gb1[i]) / n),
    W2: net.W2.map((w, i) => w - (lr * gW2[i]) / n),
    b2: net.b2 - (lr * gb2) / n,
  };
  return { net: next, loss: loss / n, gW1: gW1.map((g) => g.map((v) => v / n)), gW2: gW2.map((v) => v / n) };
}

const S = 200, XR = 1.8;
const toPx = (v: number) => ((v + XR) / (2 * XR)) * S;

export default function Network({ focus = "mlp" }: { focus?: string }) {
  const isPerceptron = focus === "perceptron";
  const showGrad = ["backpropagation", "chain-rule", "gradient-flow", "computational-graphs"].includes(focus);
  const hidden = isPerceptron ? 1 : 6;
  const data = isPerceptron ? LIN : XOR;

  const [net, setNet] = useState<Net>(() => initNet(hidden));
  const [history, setHistory] = useState<number[]>([]);
  const [grad, setGrad] = useState<{ gW1: number[][]; gW2: number[] } | null>(null);
  const [steps, setSteps] = useState(0);

  function train(times: number) {
    let cur = net;
    let last: ReturnType<typeof step> | null = null;
    const losses: number[] = [];
    for (let t = 0; t < times; t++) {
      last = step(cur, data, 0.6);
      cur = last.net;
      losses.push(last.loss);
    }
    setNet(cur);
    if (last) setGrad({ gW1: last.gW1, gW2: last.gW2 });
    setHistory((h) => [...h, ...losses].slice(-120));
    setSteps((s) => s + times);
  }
  function reset() {
    setNet(initNet(hidden));
    setHistory([]);
    setGrad(null);
    setSteps(0);
  }

  // live decision boundary — a real forward pass per grid cell
  const G = 24;
  const cells = useMemo(() => {
    const out: { i: number; j: number; p: number }[] = [];
    for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
      const x = -XR + ((i + 0.5) / G) * 2 * XR;
      const y = -XR + ((j + 0.5) / G) * 2 * XR;
      out.push({ i, j, p: forward(net, x, y).a2 });
    }
    return out;
  }, [net]);

  const acc = useMemo(() => {
    const correct = data.filter((p) => (forward(net, p.x, p.y).a2 >= 0.5 ? 1 : 0) === p.c).length;
    return Math.round((correct / data.length) * 100);
  }, [net, data]);

  const loss = history.length ? history[history.length - 1] : step(net, data, 0).loss;

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {/* decision boundary */}
        <div>
          <svg viewBox={`0 0 ${S} ${S}`} className="w-full rounded-lg border border-border" role="img" aria-label="Decision boundary learned by the network">
            {cells.map((c) => (
              <rect key={`${c.i}-${c.j}`} x={(c.i / G) * S} y={S - ((c.j + 1) / G) * S} width={S / G} height={S / G}
                fill={c.p >= 0.5 ? "#7adcf2" : "#f3b562"} opacity={0.08 + Math.abs(c.p - 0.5) * 0.5} />
            ))}
            {data.map((p, i) => (
              <circle key={i} cx={toPx(p.x)} cy={S - toPx(p.y)} r={5} fill={p.c === 1 ? "#1c6f86" : "#b5701f"} stroke="#fff" strokeWidth={1} />
            ))}
          </svg>
          <p className="mt-1 text-center text-[11px] text-muted">decision boundary · accuracy <b className="text-foreground">{acc}%</b></p>
        </div>

        {/* network graph */}
        <div>
          <svg viewBox={`0 0 ${S} ${S}`} className="w-full rounded-lg border border-border" role="img" aria-label="Network architecture with weights">
            <NetGraph net={net} grad={showGrad ? grad : null} />
          </svg>
          {/* loss curve */}
          <svg viewBox="0 0 200 40" className="mt-2 w-full rounded border border-border">
            {history.length > 1 && (() => {
              const max = Math.max(...history), min = Math.min(...history);
              const rng = max - min || 1;
              const d = history.map((l, i) => `${i === 0 ? "M" : "L"}${(i / (history.length - 1)) * 200},${38 - ((l - min) / rng) * 34}`).join(" ");
              return <path d={d} fill="none" stroke="var(--accent)" strokeWidth={1.6} />;
            })()}
            <text x={4} y={11} fontSize={8} fill="var(--muted)">loss {loss.toFixed(3)}</text>
          </svg>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => train(1)} className="rounded-full border border-accent/50 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-accent/20">Train 1 step</button>
        <button type="button" onClick={() => train(25)} className="rounded-full border border-accent/50 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-accent/20">Train 25 steps</button>
        <button type="button" onClick={reset} className="rounded-full border border-border px-3 py-1.5 text-xs text-muted hover:text-foreground">Reset</button>
        <span className="ml-auto text-xs text-muted">step <b className="text-foreground">{steps}</b></span>
      </div>
      <p className="mt-2 text-xs text-muted">
        {isPerceptron
          ? "A single neuron (no hidden layer) can only draw a straight boundary — perfect for this linearly separable set. Train it and watch the line settle."
          : showGrad
            ? "Each edge's colour is the weight's sign, its width the magnitude; after a step the glow shows the gradient backpropagated to it via the chain rule. Train and watch error flow backward."
            : "Two inputs → a tanh hidden layer → a sigmoid output. This set is XOR-like, so a straight line can't separate it — the hidden layer bends the boundary. Train and watch it curve."}
      </p>
    </div>
  );
}

function NetGraph({ net, grad }: { net: Net; grad: { gW1: number[][]; gW2: number[] } | null }) {
  const h = net.hidden;
  const inX = 34, hidX = 100, outX = 166;
  const inYs = [70, 130];
  const hidYs = Array.from({ length: h }, (_, i) => 24 + ((i + 0.5) / h) * 152);
  const outY = 100;
  const wcol = (w: number) => (w >= 0 ? "#7adcf2" : "#f3b562");
  const ww = (w: number) => 0.4 + Math.min(3, Math.abs(w) * 1.3);
  const gwidth = (g: number) => 0.5 + Math.min(4, Math.abs(g) * 14);
  return (
    <>
      {/* input→hidden edges */}
      {net.W1.map((w, i) =>
        [0, 1].map((k) => (
          <g key={`e1-${i}-${k}`}>
            {grad && <line x1={inX} y1={inYs[k]} x2={hidX} y2={hidYs[i]} stroke="#a6d98b" strokeWidth={gwidth(grad.gW1[i][k])} opacity={0.5} />}
            <line x1={inX} y1={inYs[k]} x2={hidX} y2={hidYs[i]} stroke={wcol(w[k])} strokeWidth={ww(w[k])} opacity={0.85} />
          </g>
        ))
      )}
      {/* hidden→output edges */}
      {net.W2.map((w, i) => (
        <g key={`e2-${i}`}>
          {grad && <line x1={hidX} y1={hidYs[i]} x2={outX} y2={outY} stroke="#a6d98b" strokeWidth={gwidth(grad.gW2[i])} opacity={0.5} />}
          <line x1={hidX} y1={hidYs[i]} x2={outX} y2={outY} stroke={wcol(w)} strokeWidth={ww(w)} opacity={0.85} />
        </g>
      ))}
      {/* nodes */}
      {inYs.map((y, i) => <circle key={`in${i}`} cx={inX} cy={y} r={7} fill="#0b2033" stroke="#7adcf2" strokeWidth={1.5} />)}
      {hidYs.map((y, i) => <circle key={`h${i}`} cx={hidX} cy={y} r={6} fill="#0b2033" stroke="#cfeef4" strokeWidth={1.2} />)}
      <circle cx={outX} cy={outY} r={8} fill="#0b2033" stroke="#a6d98b" strokeWidth={1.8} />
      <text x={inX} y={166} fontSize={8} fill="var(--muted)" textAnchor="middle">inputs</text>
      <text x={hidX} y={12} fontSize={8} fill="var(--muted)" textAnchor="middle">hidden</text>
      <text x={outX} y={82} fontSize={8} fill="var(--muted)" textAnchor="middle">out</text>
    </>
  );
}
