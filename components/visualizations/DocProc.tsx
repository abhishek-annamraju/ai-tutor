"use client";

/**
 * Document-processing playground — real parsing on a fixed messy document. Classifies each line into a
 * structural block, extracts a pipe table into a grid, pulls key:value metadata, and finds entities
 * (dates, money, emails, names) with real regexes. `focus` selects the panel.
 */

const DOC = `# Quarterly Report — Nivara Colony
Author: Veda | Date: 2026-03-14 | Status: Final
Contact: ops@nivara.example

Power output rose after the reactor upgrade on 2026-02-01.

| System | Uptime | Cost |
| Reactor | 99.2% | $1200 |
| Solar | 87.5% | $400 |
| Hydroponics | 95.0% | $650 |

Alice Chen approved the budget of $2250 for Q2.`;

const LINES = DOC.split("\n");

function classify(line: string): { type: string; color: string } {
  if (/^#/.test(line)) return { type: "heading", color: "#7adcf2" };
  if (/^\s*\|.*\|\s*$/.test(line)) return { type: "table-row", color: "#a6d98b" };
  if (/^[A-Za-z ]+:\s?.+(\|.+)?$/.test(line) && line.includes(":") && line.length < 60) return { type: "metadata", color: "#f3b562" };
  if (line.trim() === "") return { type: "blank", color: "var(--border)" };
  return { type: "paragraph", color: "var(--muted)" };
}

function Parse() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="mb-2 text-[11px] font-semibold text-muted">raw document → classified blocks</p>
      <div className="space-y-1 font-mono text-[11px]">
        {LINES.map((line, i) => {
          const c = classify(line);
          if (c.type === "blank") return <div key={i} className="h-2" />;
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="w-20 shrink-0 rounded px-1 text-right text-[9px] uppercase tracking-wide" style={{ color: c.color }}>{c.type}</span>
              <span className="text-foreground">{line}</span>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted">Parsing turns a flat document into typed blocks — headings, metadata, tables, paragraphs. Everything downstream (chunking, extraction) depends on getting this structure right; messy PDFs/scans are where RAG pipelines most often break.</p>
    </div>
  );
}

function TableView() {
  const rows = LINES.filter((l) => /^\s*\|.*\|\s*$/.test(l)).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
  const [head, ...body] = rows;
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="mb-2 text-[11px] font-semibold text-muted">extracted table ({body.length} rows × {head.length} cols)</p>
      <table className="text-xs">
        <thead><tr>{head.map((h) => <th key={h} className="border border-border px-2 py-1 text-left font-semibold text-foreground">{h}</th>)}</tr></thead>
        <tbody>{body.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="border border-border px-2 py-1 font-mono text-foreground">{c}</td>)}</tr>)}</tbody>
      </table>
      <p className="mt-2 text-xs text-muted">Tables carry dense structured facts that collapse into gibberish if flattened to plain text. Real table extraction preserves rows and columns so a model can answer &ldquo;what was Solar&apos;s uptime?&rdquo; correctly.</p>
    </div>
  );
}

function Metadata() {
  const pairs: [string, string][] = [];
  for (const line of LINES) {
    for (const part of line.split("|")) {
      const m = part.match(/^\s*([A-Za-z ]+):\s*(.+?)\s*$/);
      if (m && m[2].length < 40) pairs.push([m[1].trim(), m[2].trim()]);
    }
  }
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="mb-2 text-[11px] font-semibold text-muted">extracted metadata / schema</p>
      <table className="text-xs">
        <tbody>{pairs.map(([k, v], i) => (
          <tr key={i} className="border-t border-border"><td className="py-1 pr-4 font-semibold text-accent">{k}</td><td className="py-1 font-mono text-foreground">{v}</td></tr>
        ))}</tbody>
      </table>
      <p className="mt-2 text-xs text-muted">Metadata/schema extraction pulls key–value fields (author, date, status) into structured attributes — used to filter and route documents in retrieval (&ldquo;only 2026 finals&rdquo;).</p>
    </div>
  );
}

function Entities() {
  const text = DOC;
  const found = [
    ...[...text.matchAll(/\b\d{4}-\d{2}-\d{2}\b/g)].map((m) => ({ v: m[0], t: "DATE" })),
    ...[...text.matchAll(/\$\d[\d,]*/g)].map((m) => ({ v: m[0], t: "MONEY" })),
    ...[...text.matchAll(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi)].map((m) => ({ v: m[0], t: "EMAIL" })),
    ...[...text.matchAll(/\b[A-Z][a-z]+ [A-Z][a-z]+\b/g)].map((m) => ({ v: m[0], t: "PERSON" })),
  ];
  const COL: Record<string, string> = { DATE: "#7adcf2", MONEY: "#a6d98b", EMAIL: "#f3b562", PERSON: "#c6a6f2" };
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="mb-2 text-[11px] font-semibold text-muted">extracted entities</p>
      <div className="flex flex-wrap gap-1.5">
        {found.map((e, i) => (
          <span key={i} className="rounded-md border px-2 py-1 font-mono text-xs" style={{ borderColor: COL[e.t], color: "var(--foreground)" }}>
            {e.v}<sub className="ml-1 text-[9px]" style={{ color: COL[e.t] }}>{e.t}</sub>
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Entity extraction pulls dates, amounts, emails, and names out of free text (here via regex; production uses NER models). These become searchable fields and graph nodes for enterprise retrieval.</p>
    </div>
  );
}

export default function DocProc({ focus = "document-parsing" }: { focus?: string }) {
  if (focus === "table-extraction") return <TableView />;
  if (focus === "document-metadata" || focus === "schema-extraction") return <Metadata />;
  if (focus === "entity-extraction") return <Entities />;
  return <Parse />;
}
