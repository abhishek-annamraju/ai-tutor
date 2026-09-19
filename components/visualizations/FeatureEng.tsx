"use client";

import { useState } from "react";

/**
 * Feature-engineering playground. Real computation throughout: Pearson correlation of a scatter you
 * tune, |correlation|-with-target importances with a top-k selector, live histogram binning, and
 * polynomial/interaction column expansion. `focus` picks the panel.
 */

const X = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const JITTER = [0.6, -0.9, 0.4, 1.2, -1.4, 0.2, -0.6, 1.5, -0.3, 0.8];

function pearson(a: number[], b: number[]) {
  const n = a.length;
  const ma = a.reduce((s, x) => s + x, 0) / n;
  const mb = b.reduce((s, x) => s + x, 0) / n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) {
    num += (a[i] - ma) * (b[i] - mb);
    da += (a[i] - ma) ** 2;
    db += (b[i] - mb) ** 2;
  }
  return num / (Math.sqrt(da * db) || 1);
}

function Correlation() {
  const [slope, setSlope] = useState(0.8);
  const [noise, setNoise] = useState(1);
  const y = X.map((x, i) => slope * x + noise * JITTER[i] + 2);
  const r = pearson(X, y);
  const W = 300, Hh = 150;
  const ymin = Math.min(...y), ymax = Math.max(...y);
  const px = (x: number) => 20 + ((x - 1) / 9) * (W - 30);
  const py = (v: number) => Hh - 20 - ((v - ymin) / (ymax - ymin || 1)) * (Hh - 30);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${Hh}`} className="w-full">
        <line x1={20} y1={Hh - 20} x2={W - 8} y2={Hh - 20} stroke="var(--border)" />
        <line x1={20} y1={8} x2={20} y2={Hh - 20} stroke="var(--border)" />
        {X.map((x, i) => (
          <circle key={i} cx={px(x)} cy={py(y[i])} r={4} fill="var(--accent)" opacity={0.85} />
        ))}
      </svg>
      <div className="mt-3 space-y-2">
        <label className="flex items-center gap-2 text-xs text-muted">slope
          <input type="range" min={-1} max={1.5} step={0.1} value={slope} onChange={(e) => setSlope(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /></label>
        <label className="flex items-center gap-2 text-xs text-muted">noise
          <input type="range" min={0} max={3} step={0.2} value={noise} onChange={(e) => setNoise(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /></label>
      </div>
      <p className="mt-2 text-sm">Pearson r = <b className="tabular-nums" style={{ color: Math.abs(r) > 0.6 ? "#78bfa3" : "#f3b562" }}>{r.toFixed(2)}</b>
        <span className="ml-1 text-xs text-muted">{Math.abs(r) > 0.8 ? "strong" : Math.abs(r) > 0.4 ? "moderate" : "weak"} linear relationship</span></p>
    </div>
  );
}

// Six features with a fixed relationship to a target; importances = |corr with target|, computed live.
const TARGET = [3, 5, 4, 8, 7, 6, 9, 11, 10, 12];
const FEATS: Record<string, number[]> = {
  size: [1, 2, 2, 4, 4, 3, 5, 6, 5, 7],
  age: [9, 8, 8, 5, 6, 7, 4, 2, 3, 1],
  rooms: [2, 3, 2, 4, 4, 3, 5, 5, 5, 6],
  color_id: [1, 3, 2, 1, 3, 2, 1, 3, 2, 1],
  noise1: JITTER,
  zip: [5, 1, 4, 2, 3, 5, 1, 4, 2, 3],
};

function Importance() {
  const imps = Object.entries(FEATS).map(([k, v]) => ({ k, imp: Math.abs(pearson(v, TARGET)) })).sort((a, b) => b.imp - a.imp);
  const [k, setK] = useState(3);
  const max = imps[0].imp;
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <label className="mb-3 flex items-center gap-2 text-xs text-muted">keep top-k
        <input type="range" min={1} max={6} value={k} onChange={(e) => setK(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-4 text-right font-semibold text-foreground">{k}</span></label>
      <div className="space-y-1.5">
        {imps.map((f, i) => (
          <div key={f.k} className="flex items-center gap-2">
            <span className="w-16 text-xs" style={{ color: i < k ? "var(--foreground)" : "var(--muted)" }}>{f.k}</span>
            <div className="h-4 flex-1 overflow-hidden rounded bg-surface-2">
              <div className="h-full rounded" style={{ width: `${(f.imp / max) * 100}%`, background: i < k ? "var(--accent)" : "var(--surface-2)", outline: i < k ? "none" : "1px solid var(--border)" }} />
            </div>
            <span className="w-9 text-right text-[11px] tabular-nums text-muted">{f.imp.toFixed(2)}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Keeping the top {k} by |correlation with target| drops the low-signal features (noise, color_id) that only add variance.</p>
    </div>
  );
}

function Binning() {
  const data = [2, 3, 3, 4, 5, 5, 5, 6, 7, 7, 8, 9, 9, 10, 12, 14];
  const [bins, setBins] = useState(4);
  const lo = Math.min(...data), hi = Math.max(...data);
  const width = (hi - lo) / bins;
  const counts = Array.from({ length: bins }, (_, b) => data.filter((x) => {
    const idx = Math.min(bins - 1, Math.floor((x - lo) / width));
    return idx === b;
  }).length);
  const maxc = Math.max(...counts);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <label className="mb-3 flex items-center gap-2 text-xs text-muted">bins
        <input type="range" min={2} max={8} value={bins} onChange={(e) => setBins(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-4 text-right font-semibold text-foreground">{bins}</span></label>
      <div className="flex h-28 items-end gap-1">
        {counts.map((c, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex w-full flex-1 items-end rounded bg-surface-2">
              <div className="w-full rounded bg-accent" style={{ height: `${(c / maxc) * 100}%` }} />
            </div>
            <span className="text-[9px] text-muted">{(lo + i * width).toFixed(0)}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Binning turns a continuous feature into ordered buckets — more bins = finer detail but sparser counts.</p>
    </div>
  );
}

function Expand({ interaction }: { interaction: boolean }) {
  const rows = [[1, 2], [2, 3], [3, 1], [4, 2]];
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <table className="w-full text-left text-xs tabular-nums">
        <thead className="text-muted">
          <tr>
            <th className="py-1 pr-4">x₁</th>
            <th className="py-1 pr-4">x₂</th>
            {interaction ? <th className="py-1 pr-4 text-accent">x₁·x₂</th> : <><th className="py-1 pr-4 text-accent">x₁²</th><th className="py-1 pr-4 text-accent">x₂²</th></>}
          </tr>
        </thead>
        <tbody>
          {rows.map(([a, b], i) => (
            <tr key={i} className="border-t border-border">
              <td className="py-1 pr-4">{a}</td>
              <td className="py-1 pr-4">{b}</td>
              {interaction ? <td className="py-1 pr-4 text-accent">{a * b}</td> : <><td className="py-1 pr-4 text-accent">{a * a}</td><td className="py-1 pr-4 text-accent">{b * b}</td></>}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-muted">
        {interaction ? "Interaction features multiply pairs, letting a linear model capture 'A only matters when B is high'." : "Polynomial features add powers, letting a straight-line model fit curves."}
      </p>
    </div>
  );
}

export default function FeatureEng({ focus = "importance" }: { focus?: string }) {
  if (focus === "correlation") return <Correlation />;
  if (focus === "binning") return <Binning />;
  if (focus === "polynomial") return <Expand interaction={false} />;
  if (focus === "interaction") return <Expand interaction />;
  return <Importance />;
}
