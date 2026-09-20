"use client";

import { useMemo, useState } from "react";

/**
 * Classical-NLP playground — real computation over a fixed 4-document corpus. Bag-of-words counts,
 * TF-IDF weights, n-gram frequencies, a co-occurrence matrix, and a genuine naive-Bayes sentiment
 * classifier are all computed from the text; a small rule tagger does NER. `focus` selects the panel.
 */

const DOCS = [
  { text: "the movie was great and fun", label: "pos" as const },
  { text: "a fun and great film", label: "pos" as const },
  { text: "the movie was boring and bad", label: "neg" as const },
  { text: "a bad and boring film", label: "neg" as const },
];
const tok = (s: string) => s.toLowerCase().split(/\s+/).filter(Boolean);
const VOCAB = Array.from(new Set(DOCS.flatMap((d) => tok(d.text)))).sort();

function Matrix({ rows, cols, data, fmt = (v: number) => v.toString(), title }: { rows: string[]; cols: string[]; data: number[][]; fmt?: (v: number) => string; title: string }) {
  const max = Math.max(...data.flat(), 0.0001);
  return (
    <div className="overflow-x-auto">
      <p className="mb-1 text-[11px] font-semibold text-muted">{title}</p>
      <table className="text-[11px]">
        <thead><tr><th></th>{cols.map((c) => <th key={c} className="px-1 pb-1 font-mono font-medium text-muted">{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r}>
              <td className="pr-2 font-mono text-muted">{r}</td>
              {data[i].map((v, j) => (
                <td key={j} className="px-0.5 py-0.5">
                  <span className="grid h-6 w-9 place-items-center rounded font-mono text-foreground" style={{ background: `rgba(122,220,242,${0.08 + (v / max) * 0.8})` }}>{v === 0 ? "·" : fmt(v)}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BoW() {
  const data = DOCS.map((d) => { const t = tok(d.text); return VOCAB.map((w) => t.filter((x) => x === w).length); });
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <Matrix title="term × document counts" rows={DOCS.map((_, i) => `D${i + 1}`)} cols={VOCAB} data={data} />
      <p className="mt-2 text-xs text-muted">Bag of words represents each document as raw term counts, ignoring order. Simple and surprisingly strong — but &ldquo;great movie&rdquo; and &ldquo;movie great&rdquo; look identical.</p>
    </div>
  );
}

function TfIdf() {
  const N = DOCS.length;
  const df = VOCAB.map((w) => DOCS.filter((d) => tok(d.text).includes(w)).length);
  const data = DOCS.map((d) => {
    const t = tok(d.text);
    return VOCAB.map((w, j) => {
      const tf = t.filter((x) => x === w).length / t.length;
      const idf = Math.log(N / df[j]);
      return tf * idf;
    });
  });
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <Matrix title="TF-IDF weights" rows={DOCS.map((_, i) => `D${i + 1}`)} cols={VOCAB} data={data} fmt={(v) => v.toFixed(2)} />
      <p className="mt-2 text-xs text-muted">TF-IDF = term frequency × log(N / docs-with-term). Words in every document (the, and, a) get IDF ≈ 0 and vanish; distinctive words (great, boring) score high. That&apos;s the weighting classic search and text classifiers run on.</p>
    </div>
  );
}

function NGrams() {
  const [n, setN] = useState(2);
  const t = tok(DOCS[0].text);
  const grams: string[] = [];
  for (let i = 0; i <= t.length - n; i++) grams.push(t.slice(i, i + n).join(" "));
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="font-mono text-xs text-muted">&ldquo;{DOCS[0].text}&rdquo;</p>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">n
        <input type="range" min={1} max={4} value={n} onChange={(e) => setN(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-4 text-right font-semibold text-foreground">{n}</span></label>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {grams.map((g, i) => <span key={i} className="rounded-md border border-accent/40 bg-accent/10 px-2 py-1 font-mono text-xs">{g}</span>)}
      </div>
      <p className="mt-2 text-xs text-muted">An n-gram is n consecutive tokens. Larger n captures more context (&ldquo;was great&rdquo;) but the count of possible n-grams explodes and most are never seen — the sparsity that killed pure n-gram language models.</p>
    </div>
  );
}

function CoOccur() {
  // symmetric adjacent co-occurrence over the whole corpus
  const idx = new Map(VOCAB.map((w, i) => [w, i]));
  const M = VOCAB.map(() => VOCAB.map(() => 0));
  for (const d of DOCS) {
    const t = tok(d.text);
    for (let i = 0; i < t.length - 1; i++) {
      const a = idx.get(t[i])!, b = idx.get(t[i + 1])!;
      M[a][b]++; M[b][a]++;
    }
  }
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <Matrix title="adjacent co-occurrence counts" rows={VOCAB} cols={VOCAB} data={M} />
      <p className="mt-2 text-xs text-muted">Counts how often words appear next to each other across the corpus. These vectors are the raw material of distributional semantics — &ldquo;words known by the company they keep&rdquo; — and the seed of embeddings like GloVe.</p>
    </div>
  );
}

const NB_CLASSES = ["pos", "neg"] as const;
function NaiveBayes() {
  const [text, setText] = useState("great fun film");
  const result = useMemo(() => {
    const V = VOCAB.length;
    return NB_CLASSES.map((c) => {
      const docs = DOCS.filter((d) => d.label === c);
      const words = docs.flatMap((d) => tok(d.text));
      const prior = Math.log(docs.length / DOCS.length);
      let logp = prior;
      for (const w of tok(text)) {
        const count = words.filter((x) => x === w).length;
        logp += Math.log((count + 1) / (words.length + V)); // Laplace smoothing
      }
      return { c, logp };
    });
  }, [text]);
  const max = result.reduce((a, b) => (b.logp > a.logp ? b : a));
  // softmax over the two log-probs for a readable confidence
  const m = Math.max(...result.map((r) => r.logp));
  const exps = result.map((r) => Math.exp(r.logp - m));
  const z = exps.reduce((s, v) => s + v, 0);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-sm text-foreground">Naive Bayes sentiment, trained on 4 labeled reviews (2 pos, 2 neg).</p>
      <input value={text} onChange={(e) => setText(e.target.value)} className="mt-3 w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent" aria-label="Text to classify" />
      <div className="mt-3 space-y-2">
        {result.map((r, i) => (
          <div key={r.c} className="flex items-center gap-2 text-xs">
            <span className={`w-8 font-semibold ${r.c === max.c ? "text-accent" : "text-muted"}`}>{r.c}</span>
            <div className="h-3 flex-1 overflow-hidden rounded bg-surface-2"><div className="h-full rounded" style={{ width: `${(exps[i] / z) * 100}%`, background: r.c === "pos" ? "#a6d98b" : "#e07a7a" }} /></div>
            <span className="w-10 text-right font-mono text-foreground">{((exps[i] / z) * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-sm">Predicted: <b className="text-accent">{max.c}</b></p>
      <p className="mt-1 text-xs text-muted">It multiplies each word&apos;s class-likelihood (with Laplace smoothing) times the class prior — the classic fast, strong text-classification baseline.</p>
    </div>
  );
}

const KNOWN = new Set(["alice", "google", "london", "monday"]);
const TYPE: Record<string, string> = { alice: "PER", google: "ORG", london: "LOC", monday: "DATE" };
function NER() {
  const sent = "Alice visited Google in London on Monday";
  const tokens = sent.split(" ");
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-sm text-foreground">A simple rule tagger marks known/ capitalized entities.</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {tokens.map((t, i) => {
          const key = t.toLowerCase().replace(/[^a-z]/g, "");
          const ent = KNOWN.has(key);
          return (
            <span key={i} className={`rounded-md px-2 py-1 font-mono text-xs ${ent ? "border border-accent/50 bg-accent/15 text-foreground" : "text-muted"}`}>
              {t}{ent && <sub className="ml-1 text-[9px] text-accent">{TYPE[key]}</sub>}
            </span>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted">Named-entity recognition labels spans as people (PER), organizations (ORG), locations (LOC), dates, etc. Real systems use sequence models/transformers, but the task is the same: tag which tokens are entities and of what type.</p>
    </div>
  );
}

function TopicModel() {
  const data = DOCS.map((d) => { const t = tok(d.text); return VOCAB.map((w) => t.filter((x) => x === w).length); });
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <Matrix title="term × document matrix" rows={DOCS.map((_, i) => `D${i + 1}`)} cols={VOCAB} data={data} />
      <p className="mt-2 text-xs text-muted">Topic models factor this term–document matrix into latent themes. LSA takes its SVD (low-rank structure); LDA models each document as a mixture of topics and each topic as a distribution over words — here D1/D2 share a &ldquo;positive-movie&rdquo; theme, D3/D4 a &ldquo;negative&rdquo; one.</p>
    </div>
  );
}

export default function NLPStats({ focus = "bag-of-words" }: { focus?: string }) {
  if (focus === "n-grams") return <NGrams />;
  if (focus === "tf-idf") return <TfIdf />;
  if (focus === "co-occurrence-matrix") return <CoOccur />;
  if (focus === "text-classification" || focus === "sentiment-analysis") return <NaiveBayes />;
  if (focus === "named-entity-recognition") return <NER />;
  if (["topic-modeling", "latent-semantic-analysis", "latent-dirichlet-allocation"].includes(focus)) return <TopicModel />;
  return <BoW />;
}
