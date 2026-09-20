"use client";

import { useMemo, useState } from "react";

/**
 * RAG-foundations playground — a real retrieval pipeline. A fixed knowledge base is ranked against the
 * query by genuine bag-of-words cosine similarity; the top-k passages (bounded by a context-window
 * slider) are "injected" and a grounded answer is drawn only from them. `focus` shifts emphasis.
 */

const KB = [
  "The reactor core powers the colony using deuterium fusion and stays below 900 kelvin.",
  "Solar arrays on the ridge supply backup power when the reactor is offline.",
  "The hydroponics bay grows food under LED arrays tuned to red and blue light.",
  "The water reclamation system recycles ninety five percent of colony water daily.",
  "Habitat domes hold pressure at one atmosphere with an oxygen nitrogen mix.",
  "Communication relays link the colony to orbit every ninety minutes.",
];
const STOP = new Set(["the", "a", "an", "and", "of", "to", "is", "at", "on", "with", "using", "when", "how", "does", "do", "it", "in"]);
const toks = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((w) => w && !STOP.has(w));

function tf(ws: string[]) {
  const m = new Map<string, number>();
  for (const w of ws) m.set(w, (m.get(w) ?? 0) + 1);
  return m;
}
function cosine(a: Map<string, number>, b: Map<string, number>) {
  let dot = 0;
  for (const [k, v] of a) dot += v * (b.get(k) ?? 0);
  const na = Math.sqrt([...a.values()].reduce((s, v) => s + v * v, 0));
  const nb = Math.sqrt([...b.values()].reduce((s, v) => s + v * v, 0));
  return na && nb ? dot / (na * nb) : 0;
}

const PRESETS = ["how does the colony make power?", "where is food grown?", "how is water handled?"];

// All RAG-foundations topics share the same retrieval demo, so `focus` isn't needed here.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function RAGRetrieval({ focus }: { focus?: string }) {
  const [query, setQuery] = useState(PRESETS[0]);
  const [k, setK] = useState(2);
  const ranked = useMemo(() => {
    const q = tf(toks(query));
    return KB.map((text, i) => ({ i, text, score: cosine(q, tf(toks(text))) })).sort((a, b) => b.score - a.score);
  }, [query]);
  const retrieved = ranked.slice(0, k).filter((r) => r.score > 0);
  const best = retrieved[0];

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <label className="block text-xs text-muted">query
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent" aria-label="query" />
      </label>
      <div className="mt-2 flex flex-wrap gap-1">
        {PRESETS.map((p) => (
          <button key={p} type="button" onClick={() => setQuery(p)} className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${p === query ? "bg-accent text-[#062430]" : "bg-surface-2 text-muted hover:text-foreground"}`}>{p}</button>
        ))}
      </div>

      <p className="mt-3 text-[11px] font-semibold text-muted">knowledge base — ranked by cosine similarity to the query</p>
      <div className="mt-1 space-y-1.5">
        {ranked.map((r, rank) => {
          const inCtx = rank < k && r.score > 0;
          return (
            <div key={r.i} className="flex items-center gap-2 text-xs">
              <span className="w-8 shrink-0 text-right font-mono text-foreground">{r.score.toFixed(2)}</span>
              <div className="h-3 w-16 shrink-0 overflow-hidden rounded bg-surface-2"><div className="h-full rounded" style={{ width: `${r.score * 100}%`, background: inCtx ? "var(--accent)" : "var(--border)" }} /></div>
              <span className={`truncate ${inCtx ? "text-foreground" : "text-muted"}`}>{inCtx && <span className="mr-1 text-accent">▸</span>}{r.text}</span>
            </div>
          );
        })}
      </div>

      <label className="mt-3 flex items-center gap-2 text-xs text-muted">context window (top-k retrieved)
        <input type="range" min={1} max={6} value={k} onChange={(e) => setK(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-4 text-right font-semibold text-foreground">{k}</span></label>

      <div className="mt-3 rounded-lg border border-accent/30 bg-accent/5 p-3">
        <p className="text-[11px] font-semibold text-accent">grounded answer (from retrieved context only)</p>
        <p className="mt-1 text-sm text-foreground">{best ? best.text : "No relevant passage retrieved — the model should say it doesn't know rather than guess."}</p>
      </div>
      <p className="mt-2 text-xs text-muted">
        RAG = retrieve, then generate. The query is embedded, the most similar passages are pulled from the knowledge base, injected into the prompt, and the answer is grounded in them. If nothing scores above zero, a well-built RAG system abstains instead of hallucinating — that&apos;s how retrieval curbs made-up facts.
      </p>
    </div>
  );
}
