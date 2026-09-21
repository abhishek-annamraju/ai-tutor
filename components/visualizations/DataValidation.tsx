"use client";

import { useMemo, useState } from "react";

/**
 * Data-engineering playground — three real tools over a fixed sample dataset.
 *  • validate: run genuine schema/range/format/null checks cell-by-cell, flag failures, and compute a
 *    real data-quality score (valid cells / checked cells).
 *  • pipeline: compute batch vs streaming latency and throughput from the parameters and test an SLA.
 *  • lineage: a real dependency DAG (raw→validated→features→model) with computed upstream/downstream
 *    impact when a node changes, plus version tags (lineage / versioning / catalogs).
 * `focus` selects the tool.
 */

// ————— validate —————
type Row = { id: number; age: string; email: string; price: string; date: string };
const ROWS: Row[] = [
  { id: 1, age: "34", email: "ada@x.com", price: "120", date: "2026-02-01" },
  { id: 2, age: "-5", email: "bad-email", price: "120", date: "2026-02-03" },
  { id: 3, age: "29", email: "cleo@y.io", price: "-10", date: "2026-02-04" },
  { id: 4, age: "41", email: "dan@z.co", price: "80", date: "" },
  { id: 5, age: "250", email: "eve@w.com", price: "60", date: "2026-02-06" },
  { id: 6, age: "37", email: "finn@v.com", price: "95", date: "2026-02-07" },
];
const CHECKS = {
  age: (v: string) => /^\d+$/.test(v) && +v >= 0 && +v <= 120,
  email: (v: string) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v),
  price: (v: string) => /^-?\d+(\.\d+)?$/.test(v) && +v > 0,
  date: (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v),
};
const COLS = ["age", "email", "price", "date"] as const;

function ValidatePanel() {
  const flags = useMemo(() => ROWS.map((r) => ({ id: r.id, cells: Object.fromEntries(COLS.map((c) => [c, CHECKS[c](r[c])])) as Record<string, boolean> })), []);
  const total = ROWS.length * COLS.length;
  const valid = flags.reduce((s, f) => s + COLS.filter((c) => f.cells[c]).length, 0);
  const score = valid / total;
  const perCol = Object.fromEntries(COLS.map((c) => [c, flags.filter((f) => f.cells[c]).length]));
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] font-semibold text-muted">sample batch — cells failing a schema/range/format/null check are flagged</p>
      <table className="mt-2 w-full text-[11px]">
        <thead><tr className="text-muted"><th className="px-1 text-left">id</th>{COLS.map((c) => <th key={c} className="px-1 text-left">{c} ({perCol[c]}/{ROWS.length})</th>)}</tr></thead>
        <tbody>
          {ROWS.map((r, i) => (
            <tr key={r.id} className="border-t border-border">
              <td className="px-1 font-mono text-muted">{r.id}</td>
              {COLS.map((c) => {
                const ok = flags[i].cells[c];
                return <td key={c} className="px-1 font-mono" style={{ color: ok ? "var(--foreground)" : "#e5484d", background: ok ? "transparent" : "color-mix(in srgb, #e5484d 14%, transparent)" }}>{r[c] === "" ? "∅" : r[c]}{!ok && " ✗"}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded bg-surface-2"><div className="h-full rounded" style={{ width: `${score * 100}%`, background: score > 0.85 ? "#a6d98b" : score > 0.7 ? "#f3b562" : "#e5484d" }} /></div>
        <span className="font-mono text-sm font-semibold text-foreground">{(score * 100).toFixed(0)}% quality</span>
      </div>
      <p className="mt-2 text-xs text-muted">Garbage in, garbage out: validation catches bad rows at ingestion — before they corrupt features, training, and predictions. A quality score turns &ldquo;is the data OK?&rdquo; into a number you can gate a pipeline on.</p>
    </div>
  );
}

// ————— pipeline —————
function PipelinePanel() {
  const [rps, setRps] = useState(500); // records/sec arriving
  const perRecMs = 4;      // streaming processing time per record
  const batchWindowS = 300; // 5-min batch window
  const streamLatency = perRecMs; // ms
  const streamThroughput = Math.min(rps, Math.floor(1000 / perRecMs)); // capped by per-record cost
  const batchLatency = batchWindowS * 1000 / 2; // avg wait ≈ half the window
  const batchThroughput = rps; // whole window drained at once → keeps up with arrival
  const sla = 2000; // ms freshness SLA
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <label className="flex items-center gap-2 text-xs text-muted">arrival rate
        <input type="range" min={50} max={2000} step={50} value={rps} onChange={(e) => setRps(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-20 text-right font-mono text-foreground">{rps} rec/s</span></label>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        {[["Batch", batchLatency, batchThroughput], ["Streaming", streamLatency, streamThroughput]].map(([name, lat, thr]) => (
          <div key={name as string} className="rounded-lg border border-border p-2">
            <p className="font-semibold text-foreground">{name as string}</p>
            <p className="mt-1 font-mono text-[11px] text-muted">latency <span className="text-foreground">{(lat as number) >= 1000 ? `${((lat as number) / 1000).toFixed(0)}s` : `${lat}ms`}</span></p>
            <p className="font-mono text-[11px] text-muted">throughput <span className="text-foreground">{thr as number} rec/s</span></p>
            <p className="mt-1 text-[10px]" style={{ color: (lat as number) <= sla ? "#4c9a2a" : "#e5484d" }}>{(lat as number) <= sla ? "✓ meets 2s freshness SLA" : "✗ too stale for 2s SLA"}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Batch drains a whole window at once — high throughput, but data waits (high latency). Streaming processes each record on arrival — fresh (low latency), but per-record work caps throughput. The freshness SLA decides which you need.</p>
    </div>
  );
}

// ————— lineage —————
const NODES = ["raw", "validated", "features", "model", "dashboard"] as const;
type Node = typeof NODES[number];
const EDGES: [Node, Node][] = [["raw", "validated"], ["validated", "features"], ["features", "model"], ["model", "dashboard"], ["validated", "dashboard"]];
const VERS: Record<Node, string> = { raw: "v12", validated: "v9", features: "v7", model: "v4", dashboard: "v4" };
const ROWSN: Record<Node, string> = { raw: "1.2M", validated: "1.05M", features: "1.05M", model: "—", dashboard: "—" };

function LineagePanel() {
  const [sel, setSel] = useState<Node>("validated");
  const { up, down } = useMemo(() => {
    const up = new Set<Node>(), down = new Set<Node>();
    const walk = (n: Node, dir: "up" | "down", acc: Set<Node>) => {
      for (const [a, b] of EDGES) {
        if (dir === "down" && a === n && !acc.has(b)) { acc.add(b); walk(b, dir, acc); }
        if (dir === "up" && b === n && !acc.has(a)) { acc.add(a); walk(a, dir, acc); }
      }
    };
    walk(sel, "up", up); walk(sel, "down", down);
    return { up, down };
  }, [sel]);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] font-semibold text-muted">data lineage — click a dataset to see what it depends on and what breaks if it changes</p>
      <div className="mt-3 flex flex-wrap items-center gap-1">
        {NODES.map((n, i) => {
          const role = n === sel ? "sel" : up.has(n) ? "up" : down.has(n) ? "down" : "none";
          const bg = role === "sel" ? "var(--accent)" : role === "up" ? "color-mix(in srgb,#7adcf2 22%,var(--surface-2))" : role === "down" ? "color-mix(in srgb,#f3b562 22%,var(--surface-2))" : "var(--surface-2)";
          return (
            <div key={n} className="flex items-center gap-1">
              <button type="button" onClick={() => setSel(n)} className="rounded-lg border border-border px-2 py-1 text-left" style={{ background: bg, color: role === "sel" ? "#062430" : "var(--foreground)" }}>
                <span className="block text-[11px] font-semibold">{n}</span>
                <span className="block font-mono text-[9px] opacity-80">{VERS[n]} · {ROWSN[n]}</span>
              </button>
              {i < NODES.length - 1 && <span className="text-muted">→</span>}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex gap-3 text-[11px]">
        <span><span className="inline-block h-2 w-2 rounded-sm" style={{ background: "#7adcf2" }} /> upstream (depends on): <span className="font-mono text-foreground">{[...up].join(", ") || "none"}</span></span>
      </div>
      <div className="mt-1 text-[11px]"><span className="inline-block h-2 w-2 rounded-sm" style={{ background: "#f3b562" }} /> downstream (breaks if changed): <span className="font-mono text-foreground">{[...down].join(", ") || "none"}</span></div>
      <p className="mt-2 text-xs text-muted">Lineage records where each dataset comes from and feeds. Versions (<span className="font-mono">{VERS[sel]}</span>) plus lineage let you reproduce a result and know the blast radius before you change an upstream table — the backbone of a data catalog.</p>
    </div>
  );
}

export default function DataValidation({ focus = "validation" }: { focus?: string }) {
  if (focus === "batch" || focus === "streaming" || focus === "data-pipelines") return <PipelinePanel />;
  if (focus === "lineage" || focus === "versioning" || focus === "catalogs") return <LineagePanel />;
  return <ValidatePanel />;
}
