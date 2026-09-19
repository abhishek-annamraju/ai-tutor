"use client";

import { useState } from "react";

/**
 * Model-evaluation playground. A fixed set of 20 scored examples drives everything live: move the
 * decision threshold to recompute the confusion matrix, precision/recall/F1; sweep it for ROC (with
 * trapezoid AUC) and PR curves; a reliability diagram for calibration; per-example log loss; a
 * bias–variance curve over model complexity; and a train/val/test + k-fold partition view.
 */

type Ex = { p: number; y: 0 | 1 };
const DATA: Ex[] = [
  { p: 0.95, y: 1 }, { p: 0.9, y: 1 }, { p: 0.85, y: 1 }, { p: 0.8, y: 0 }, { p: 0.75, y: 1 },
  { p: 0.7, y: 1 }, { p: 0.65, y: 0 }, { p: 0.6, y: 1 }, { p: 0.55, y: 1 }, { p: 0.5, y: 0 },
  { p: 0.45, y: 1 }, { p: 0.4, y: 0 }, { p: 0.35, y: 0 }, { p: 0.3, y: 1 }, { p: 0.25, y: 0 },
  { p: 0.2, y: 0 }, { p: 0.15, y: 0 }, { p: 0.1, y: 0 }, { p: 0.08, y: 1 }, { p: 0.05, y: 0 },
];
const POS = DATA.filter((d) => d.y === 1).length;
const NEG = DATA.length - POS;

function confusion(t: number) {
  let tp = 0, fp = 0, tn = 0, fn = 0;
  for (const d of DATA) {
    const pred = d.p >= t ? 1 : 0;
    if (pred === 1 && d.y === 1) tp++;
    else if (pred === 1 && d.y === 0) fp++;
    else if (pred === 0 && d.y === 0) tn++;
    else fn++;
  }
  return { tp, fp, tn, fn };
}
function rocPoints() {
  const ts = [1.01, ...DATA.map((d) => d.p).sort((a, b) => b - a), -0.01];
  return ts.map((t) => {
    const { tp, fp } = confusion(t);
    return { fpr: fp / NEG, tpr: tp / POS };
  });
}
function auc(pts: { fpr: number; tpr: number }[]) {
  let a = 0;
  for (let i = 1; i < pts.length; i++) a += (pts[i].fpr - pts[i - 1].fpr) * (pts[i].tpr + pts[i - 1].tpr) / 2;
  return a;
}

function Metrics({ focus }: { focus: string }) {
  const [t, setT] = useState(0.5);
  const { tp, fp, tn, fn } = confusion(t);
  const precision = tp / (tp + fp || 1);
  const recall = tp / (tp + fn || 1);
  const f1 = (2 * precision * recall) / (precision + recall || 1);
  const acc = (tp + tn) / DATA.length;
  const cell = (n: number, label: string, good: boolean) => (
    <div className="rounded-lg border p-2 text-center" style={{ borderColor: good ? "rgba(120,191,163,0.5)" : "rgba(232,117,117,0.5)", background: good ? "rgba(120,191,163,0.12)" : "rgba(232,117,117,0.1)" }}>
      <p className="text-lg font-semibold tabular-nums">{n}</p>
      <p className="text-[10px] text-muted">{label}</p>
    </div>
  );
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <label className="mb-3 flex items-center gap-2 text-xs text-muted">threshold
        <input type="range" min={0.05} max={0.96} step={0.05} value={t} onChange={(e) => setT(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-8 text-right font-semibold text-foreground tabular-nums">{t.toFixed(2)}</span></label>
      <div className="grid grid-cols-2 gap-2">
        {cell(tp, "true pos", true)}
        {cell(fp, "false pos", false)}
        {cell(fn, "false neg", false)}
        {cell(tn, "true neg", true)}
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2 text-center">
        {[["precision", precision, "f1-score"], ["recall", recall, "f1-score"], ["F1", f1, "f1-score"], ["accuracy", acc, "confusion-matrix"]].map(([l, v]) => (
          <div key={l as string} className="rounded-lg border p-2" style={{ borderColor: (focus === "f1-score" && l === "F1") ? "var(--accent)" : "var(--border)", background: "var(--surface-2)" }}>
            <p className="text-sm font-semibold tabular-nums text-accent">{(v as number).toFixed(2)}</p>
            <p className="text-[10px] text-muted">{l as string}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Raise the threshold → fewer positives → higher precision, lower recall. F1 balances the two.</p>
    </div>
  );
}

function Curve({ kind }: { kind: "roc" | "pr" }) {
  const [t, setT] = useState(0.5);
  const roc = rocPoints();
  const a = auc(roc);
  const prPts = [1.01, ...DATA.map((d) => d.p).sort((x, y) => y - x)].map((th) => {
    const { tp, fp, fn } = confusion(th);
    return { recall: tp / (tp + fn || 1), precision: tp / (tp + fp || 1) };
  });
  const cur = confusion(t);
  const curPt = kind === "roc"
    ? { x: cur.fp / NEG, y: cur.tp / POS }
    : { x: cur.tp / (cur.tp + cur.fn || 1), y: cur.tp / (cur.tp + cur.fp || 1) };
  const W = 240, H = 200, pad = 28;
  const sx = (v: number) => pad + v * (W - pad - 8);
  const sy = (v: number) => H - pad - v * (H - pad - 8);
  const pts = kind === "roc" ? roc.map((p) => ({ x: p.fpr, y: p.tpr })) : prPts.map((p) => ({ x: p.recall, y: p.precision }));
  const path = pts.map((p, i) => `${i ? "L" : "M"} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`).join(" ");
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[280px]">
        <line x1={pad} y1={H - pad} x2={W - 8} y2={H - pad} stroke="var(--border)" />
        <line x1={pad} y1={8} x2={pad} y2={H - pad} stroke="var(--border)" />
        {kind === "roc" && <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke="var(--muted)" strokeDasharray="4 4" opacity={0.5} />}
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2} />
        <circle cx={sx(curPt.x)} cy={sy(curPt.y)} r={5} fill="#f3b562" />
        <text x={pad} y={H - 8} fontSize={9} fill="var(--muted)">{kind === "roc" ? "FPR" : "recall"}</text>
        <text x={10} y={16} fontSize={9} fill="var(--muted)">{kind === "roc" ? "TPR" : "precision"}</text>
      </svg>
      <label className="mt-2 flex items-center gap-2 text-xs text-muted">threshold
        <input type="range" min={0.05} max={0.96} step={0.05} value={t} onChange={(e) => setT(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /></label>
      {kind === "roc" && <p className="mt-1 text-sm">AUC = <b className="tabular-nums text-accent">{a.toFixed(3)}</b> <span className="text-xs text-muted">— 1.0 is perfect, 0.5 is random</span></p>}
      {kind === "pr" && <p className="mt-1 text-xs text-muted">The PR curve is the honest picture under class imbalance, where ROC can look deceptively good.</p>}
    </div>
  );
}

function Calibration() {
  const bins = [0, 0.2, 0.4, 0.6, 0.8, 1.0];
  const rows = [] as { mid: number; pred: number; actual: number; n: number }[];
  for (let b = 0; b < bins.length - 1; b++) {
    const group = DATA.filter((d) => d.p >= bins[b] && d.p < bins[b + 1] + (b === bins.length - 2 ? 0.001 : 0));
    if (!group.length) continue;
    rows.push({ mid: (bins[b] + bins[b + 1]) / 2, pred: group.reduce((s, d) => s + d.p, 0) / group.length, actual: group.filter((d) => d.y === 1).length / group.length, n: group.length });
  }
  const W = 220, H = 180, pad = 26;
  const sx = (v: number) => pad + v * (W - pad - 8);
  const sy = (v: number) => H - pad - v * (H - pad - 8);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[260px]">
        <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke="var(--muted)" strokeDasharray="4 4" opacity={0.6} />
        <path d={rows.map((r, i) => `${i ? "L" : "M"} ${sx(r.pred).toFixed(1)} ${sy(r.actual).toFixed(1)}`).join(" ")} fill="none" stroke="var(--accent)" strokeWidth={2} />
        {rows.map((r, i) => <circle key={i} cx={sx(r.pred)} cy={sy(r.actual)} r={4} fill="var(--accent)" />)}
        <text x={pad} y={H - 8} fontSize={9} fill="var(--muted)">predicted</text>
        <text x={8} y={14} fontSize={9} fill="var(--muted)">actual</text>
      </svg>
      <p className="mt-2 text-xs text-muted">A calibrated model sits on the diagonal: when it says 70%, it&apos;s right ~70% of the time.</p>
    </div>
  );
}

function LogLoss() {
  const eps = 1e-6;
  const losses = DATA.map((d) => -(d.y * Math.log(Math.max(d.p, eps)) + (1 - d.y) * Math.log(Math.max(1 - d.p, eps))));
  const total = losses.reduce((s, l) => s + l, 0) / losses.length;
  const worst = Math.max(...losses);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex h-24 items-end gap-0.5">
        {DATA.map((d, i) => (
          <div key={i} className="flex flex-1 items-end rounded-sm bg-surface-2" title={`y=${d.y}, p=${d.p}`}>
            <div className="w-full rounded-sm" style={{ height: `${(losses[i] / worst) * 100}%`, background: d.y === 1 ? "#7adcf2" : "#f3b562" }} />
          </div>
        ))}
      </div>
      <p className="mt-2 text-sm">mean log loss = <b className="tabular-nums text-accent">{total.toFixed(3)}</b></p>
      <p className="mt-1 text-xs text-muted">Confident-and-wrong examples (a high bar) dominate the loss — being sure and wrong is punished hardest.</p>
    </div>
  );
}

function BiasVariance() {
  const [c, setC] = useState(4);
  const points = Array.from({ length: 10 }, (_, i) => i + 1);
  const bias2 = (x: number) => 1.2 / x; // falls with complexity
  const varc = (x: number) => 0.02 * x * x; // rises with complexity
  const irr = 0.15;
  const train = (x: number) => Math.max(0.02, 1.1 / x - 0.05);
  const test = (x: number) => bias2(x) + varc(x) + irr;
  const W = 240, H = 170, pad = 26;
  const maxY = 1.4;
  const sx = (x: number) => pad + ((x - 1) / 9) * (W - pad - 8);
  const sy = (v: number) => H - pad - (v / maxY) * (H - pad - 8);
  const line = (f: (x: number) => number) => points.map((x, i) => `${i ? "L" : "M"} ${sx(x).toFixed(1)} ${sy(f(x)).toFixed(1)}`).join(" ");
  const bestC = points.reduce((best, x) => (test(x) < test(best) ? x : best), 1);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[300px]">
        <line x1={pad} y1={H - pad} x2={W - 8} y2={H - pad} stroke="var(--border)" />
        <path d={line(train)} fill="none" stroke="#7adcf2" strokeWidth={2} />
        <path d={line(test)} fill="none" stroke="#f3b562" strokeWidth={2} />
        <line x1={sx(c)} y1={8} x2={sx(c)} y2={H - pad} stroke="var(--accent)" strokeDasharray="3 3" opacity={0.6} />
        <text x={pad} y={H - 8} fontSize={9} fill="var(--muted)">complexity →</text>
        <text x={W - 70} y={20} fontSize={9} fill="#7adcf2">train err</text>
        <text x={W - 70} y={32} fontSize={9} fill="#f3b562">test err</text>
      </svg>
      <label className="mt-2 flex items-center gap-2 text-xs text-muted">complexity
        <input type="range" min={1} max={10} value={c} onChange={(e) => setC(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-4 text-right font-semibold text-foreground">{c}</span></label>
      <p className="mt-1 text-xs text-muted">
        {c < bestC ? "Underfit — high bias: both errors are high." : c > bestC ? "Overfit — high variance: train keeps dropping but test climbs." : "Sweet spot — lowest test error, bias and variance balanced."}
      </p>
    </div>
  );
}

function Split({ focus }: { focus: string }) {
  const [k, setK] = useState(focus === "leave-one-out-validation" ? 10 : 5);
  const cv = focus !== "train-validation-test-split";
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      {cv ? (
        <>
          <label className="mb-3 flex items-center gap-2 text-xs text-muted">k folds
            <input type="range" min={2} max={10} value={k} onChange={(e) => setK(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
            <span className="w-4 text-right font-semibold text-foreground">{k}</span></label>
          <div className="space-y-1">
            {Array.from({ length: k }, (_, round) => (
              <div key={round} className="flex gap-0.5">
                {Array.from({ length: k }, (_, f) => (
                  <div key={f} className="h-4 flex-1 rounded-sm" style={{ background: f === round ? "#f3b562" : "#7adcf2", opacity: f === round ? 1 : 0.5 }} />
                ))}
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">Each row is one round: amber = validation fold, blue = training. Every point is validated exactly once — {k === 10 && focus === "leave-one-out-validation" ? "at k = n this is leave-one-out." : "that's k-fold cross-validation."}</p>
        </>
      ) : (
        <>
          <div className="flex h-8 overflow-hidden rounded-lg">
            <div className="flex items-center justify-center bg-[#7adcf2] text-[11px] font-semibold text-[#062430]" style={{ width: "60%" }}>train 60%</div>
            <div className="flex items-center justify-center bg-[#a6d98b] text-[11px] font-semibold text-[#062430]" style={{ width: "20%" }}>val 20%</div>
            <div className="flex items-center justify-center bg-[#f3b562] text-[11px] font-semibold text-[#062430]" style={{ width: "20%" }}>test 20%</div>
          </div>
          <p className="mt-2 text-xs text-muted">Train to fit, validation to tune, test seen once at the end. The test set must stay untouched to give an honest final estimate.</p>
        </>
      )}
    </div>
  );
}

export default function Evaluation({ focus = "confusion-matrix" }: { focus?: string }) {
  if (focus === "roc-curve" || focus === "auc-roc") return <Curve kind="roc" />;
  if (focus === "precision-recall-curve") return <Curve kind="pr" />;
  if (focus === "calibration") return <Calibration />;
  if (focus === "log-loss") return <LogLoss />;
  if (focus === "bias-variance-tradeoff" || focus === "underfitting") return <BiasVariance />;
  if (["train-validation-test-split", "k-fold-cross-validation", "stratified-k-fold", "leave-one-out-validation"].includes(focus)) return <Split focus={focus} />;
  return <Metrics focus={focus} />;
}
