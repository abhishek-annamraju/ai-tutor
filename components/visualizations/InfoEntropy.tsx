"use client";

import { useState } from "react";

// Two distributions p (reality) and q (your model) over three outcomes. Everything is computed live
// in bits: entropy H(p), cross-entropy H(p,q), KL(p‖q) and the symmetric Jensen–Shannon divergence.
const LABELS = ["A", "B", "C"];

function norm(w: number[]) {
  const s = w.reduce((a, b) => a + b, 0) || 1;
  return w.map((x) => x / s);
}
const log2 = (x: number) => Math.log(x) / Math.LN2;
const H = (p: number[]) => -p.reduce((a, pi) => a + (pi > 0 ? pi * log2(pi) : 0), 0);
const cross = (p: number[], q: number[]) => -p.reduce((a, pi, i) => a + (pi > 0 ? pi * log2(Math.max(q[i], 1e-9)) : 0), 0);
const kl = (p: number[], q: number[]) => p.reduce((a, pi, i) => a + (pi > 0 ? pi * log2(pi / Math.max(q[i], 1e-9)) : 0), 0);

export default function InfoEntropy({ focus = "entropy" }: { focus?: string }) {
  const [pw, setPw] = useState([0.6, 0.3, 0.1]);
  const [qw, setQw] = useState([0.4, 0.4, 0.2]);
  const p = norm(pw);
  const q = norm(qw);
  const m = p.map((pi, i) => (pi + q[i]) / 2);
  const js = 0.5 * kl(p, m) + 0.5 * kl(q, m);

  const metrics = [
    { key: "entropy", label: "H(p) entropy", value: H(p), tone: "#7adcf2", hint: "uncertainty in reality" },
    { key: "cross-entropy", label: "H(p,q) cross-entropy", value: cross(p, q), tone: "#f3b562", hint: "cost of using q for p" },
    { key: "kl-divergence", label: "KL(p‖q)", value: kl(p, q), tone: "#e87575", hint: "extra bits from q≠p" },
    { key: "jensen-shannon-divergence", label: "JS divergence", value: js, tone: "#a6d98b", hint: "symmetric, bounded" },
  ];

  const Dist = (name: string, w: number[], set: (n: number[]) => void, tone: string, vals: number[]) => (
    <div>
      <p className="mb-1 text-xs font-semibold" style={{ color: tone }}>{name}</p>
      <div className="flex items-end gap-2">
        {vals.map((v, i) => (
          <div key={i} className="flex-1">
            <div className="flex h-24 items-end rounded bg-surface-2">
              <div className="w-full rounded" style={{ height: `${v * 100}%`, background: tone }} />
            </div>
            <input type="range" min={0.05} max={1} step={0.05} value={w[i]} onChange={(e) => { const n = [...w]; n[i] = +e.target.value; set(n); }} className="mt-1 w-full accent-[color:var(--accent)]" />
            <p className="text-center text-[10px] text-muted">{LABELS[i]} {(v * 100).toFixed(0)}%</p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {Dist("p — reality", pw, setPw, "#7adcf2", p)}
        {Dist("q — your model", qw, setQw, "#f3b562", q)}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {metrics.map((mm) => {
          const on = mm.key === focus || !["entropy", "cross-entropy", "kl-divergence", "jensen-shannon-divergence"].includes(focus);
          return (
            <div key={mm.key} className="rounded-lg border p-2.5" style={{ borderColor: mm.key === focus ? mm.tone : "var(--border)", background: mm.key === focus ? `${mm.tone}1a` : "var(--surface-2)", opacity: on ? 1 : 0.55 }}>
              <div className="flex items-baseline justify-between gap-1">
                <span className="text-[11px] text-muted">{mm.label}</span>
              </div>
              <p className="text-lg font-semibold tabular-nums" style={{ color: mm.tone }}>{mm.value.toFixed(2)}<span className="ml-0.5 text-xs text-muted">bits</span></p>
              <p className="text-[10px] text-muted">{mm.hint}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
