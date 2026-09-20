"use client";

import { useMemo, useState } from "react";

/**
 * Text-processing playground — real string algorithms. Whitespace/word tokenization of a fixed
 * sentence, a genuine tiny BPE that merges the most-frequent adjacent pair over a mini-corpus (step
 * through the merges and watch a word's tokenization change), and real normalization/stemming/
 * lemmatization transforms. `focus` selects the panel.
 */

const SENTENCE = "The Transformers, don't they? Learning-Lab rocks!!";

function Chips({ tokens }: { tokens: string[] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {tokens.map((t, i) => (
        <span key={i} className="rounded-md border border-accent/40 bg-accent/10 px-2 py-1 font-mono text-xs text-foreground">{t === " " ? "␣" : t}</span>
      ))}
    </div>
  );
}

function WordTok({ mode }: { mode: "whitespace" | "word" }) {
  const tokens = mode === "whitespace" ? SENTENCE.split(/\s+/) : SENTENCE.toLowerCase().match(/[a-z]+|[^\sa-z]/g) ?? [];
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="font-mono text-xs text-muted">&ldquo;{SENTENCE}&rdquo;</p>
      <Chips tokens={tokens} />
      <p className="mt-3 text-xs text-muted">
        {mode === "whitespace"
          ? `Whitespace tokenization just splits on spaces → ${tokens.length} tokens. Punctuation stays glued to words ("they?"), and casing is kept — crude but simple.`
          : `Word tokenization lowercases and separates punctuation into its own tokens → ${tokens.length} tokens. Cleaner, but the vocabulary explodes with every word form.`}
      </p>
    </div>
  );
}

// ——— real BPE over a fixed weighted corpus ———
const CORPUS: Record<string, number> = { low: 5, lower: 2, newest: 6, widest: 3, newer: 2 };
type Merge = [string, string];

function runBPE(numMerges: number) {
  // each word → list of symbols ending with the end-of-word marker "·"
  const words: { syms: string[]; freq: number }[] = Object.entries(CORPUS).map(([w, f]) => ({ syms: [...w, "·"], freq: f }));
  const merges: Merge[] = [];
  for (let step = 0; step < numMerges; step++) {
    const pairs = new Map<string, number>();
    for (const { syms, freq } of words)
      for (let i = 0; i < syms.length - 1; i++) {
        const key = syms[i] + "\u0000" + syms[i + 1];
        pairs.set(key, (pairs.get(key) ?? 0) + freq);
      }
    if (pairs.size === 0) break;
    let best = "", bestC = -1;
    for (const [k, c] of pairs) if (c > bestC) { bestC = c; best = k; }
    const [a, b] = best.split("\u0000");
    merges.push([a, b]);
    for (const word of words) {
      const out: string[] = [];
      for (let i = 0; i < word.syms.length; i++) {
        if (i < word.syms.length - 1 && word.syms[i] === a && word.syms[i + 1] === b) { out.push(a + b); i++; }
        else out.push(word.syms[i]);
      }
      word.syms = out;
    }
  }
  return { merges, words };
}

function BPE() {
  const [n, setN] = useState(3);
  const { merges, words } = useMemo(() => runBPE(n), [n]);
  const target = words.find((w) => w.syms.join("").replace("·", "") === "newest")!;
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-sm text-foreground">Byte Pair Encoding starts from characters and repeatedly merges the most frequent adjacent pair.</p>
      <p className="mt-2 text-xs text-muted">Corpus (with counts): {Object.entries(CORPUS).map(([w, f]) => `${w}×${f}`).join(", ")}</p>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted">merges
        <input type="range" min={0} max={10} value={n} onChange={(e) => setN(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" />
        <span className="w-4 text-right font-semibold text-foreground">{n}</span></label>
      <div className="mt-3 text-xs">
        <p className="text-muted">Learned merges (in order):</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {merges.length === 0 ? <span className="text-muted">— none yet —</span> : merges.map(([a, b], i) => (
            <span key={i} className="rounded-md border border-border bg-surface-2 px-2 py-0.5 font-mono">{a}+{b} → {a + b}</span>
          ))}
        </div>
      </div>
      <p className="mt-3 text-sm">&ldquo;newest&rdquo; tokenizes as:</p>
      <Chips tokens={target.syms} />
      <p className="mt-2 text-xs text-muted">More merges → longer subword tokens and a smaller sequence. This is exactly how GPT/BERT tokenizers keep a fixed vocab while still representing any word.</p>
    </div>
  );
}

// ——— real normalization / stemming / lemmatization ———
const STEM_RULES: [RegExp, string][] = [[/(ing|ly|ed|ies|ied|ies|s)$/, ""], [/(ational)$/, "ate"], [/(iveness|fulness)$/, ""]];
const LEMMA: Record<string, string> = { was: "be", are: "be", better: "good", mice: "mouse", running: "run", studies: "study", went: "go" };

function Transforms({ focus }: { focus: string }) {
  const messy = "  The  MICE were Running... and studies WENT better!!  ";
  const normalized = messy.toLowerCase().replace(/[^a-z\s]/g, "").replace(/\s+/g, " ").trim();
  const tokens = normalized.split(" ");
  const stem = (w: string) => { for (const [re, rep] of STEM_RULES) if (re.test(w)) return w.replace(re, rep); return w; };
  const rows = tokens.map((w) => ({ w, stem: stem(w), lemma: LEMMA[w] ?? w }));
  const show = focus === "stemming" ? "stem" : focus === "lemmatization" ? "lemma" : "norm";
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="font-mono text-[11px] text-muted">raw: &ldquo;{messy}&rdquo;</p>
      <p className="mt-1 font-mono text-xs text-foreground">normalized: &ldquo;{normalized}&rdquo;</p>
      {show === "norm" ? (
        <p className="mt-3 text-xs text-muted">Normalization/cleaning lowercases, strips punctuation, and collapses whitespace — turning messy raw text into a consistent stream before anything else.</p>
      ) : (
        <>
          <table className="mt-3 w-full text-xs">
            <thead><tr className="text-muted"><th className="text-left font-medium">token</th><th className="text-left font-medium">{show === "stem" ? "stem" : "lemma"}</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="py-1 font-mono">{r.w}</td>
                  <td className="py-1 font-mono text-accent">{show === "stem" ? r.stem : r.lemma}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted">
            {show === "stem"
              ? "Stemming chops suffixes with crude rules — fast but can produce non-words (studi)."
              : "Lemmatization maps a word to its dictionary base form using vocabulary/morphology (was→be, better→good) — slower but linguistically correct."}
          </p>
        </>
      )}
    </div>
  );
}

export default function Tokenize({ focus = "tokenization" }: { focus?: string }) {
  if (focus === "word-tokenization") return <WordTok mode="word" />;
  if (["subword-tokenization", "byte-pair-encoding", "sentencepiece", "wordpiece"].includes(focus)) return <BPE />;
  if (["text-normalization", "text-cleaning", "stemming", "lemmatization"].includes(focus)) return <Transforms focus={focus} />;
  return <WordTok mode="whitespace" />;
}
