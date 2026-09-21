"use client";

import { useMemo, useState } from "react";

/**
 * Vision-language playground — a real CLIP-style contrastive similarity matrix. Fixed image and text
 * embeddings give a genuine cosine-similarity matrix; a row softmax turns it into retrieval / zero-shot
 * probabilities. The contrastive objective wants the diagonal (matching pairs) brightest. Select an
 * image row to see zero-shot classification pick the best caption. `focus` shifts the framing.
 */

const CONCEPTS = ["dog", "cat", "car", "plane", "boat"];
// fixed 4-D concept prototypes; images and texts are small perturbations of them
const PROTO: Record<string, number[]> = {
  dog: [1.0, 0.15, 0.0, 0.2], cat: [0.85, 0.35, 0.05, 0.15], car: [0.05, 1.0, 0.2, 0.0], plane: [0.0, 0.7, 0.6, 0.05], boat: [0.1, 0.1, 0.1, 1.0],
};
const add = (a: number[], b: number[]) => a.map((x, i) => x + b[i]);
const IMG = CONCEPTS.map((c) => add(PROTO[c], [0.05, -0.03, 0.02, 0.0]));
const TXT = CONCEPTS.map((c) => add(PROTO[c], [-0.02, 0.04, -0.01, 0.03]));
const cos = (a: number[], b: number[]) => { let d = 0, na = 0, nb = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; } return d / (Math.sqrt(na) * Math.sqrt(nb)); };

export default function CLIPMatrix({ focus = "contrastive" }: { focus?: string }) {
  const [temp, setTemp] = useState(0.1);
  const [row, setRow] = useState(0); // selected image
  const M = useMemo(() => IMG.map((im) => TXT.map((tx) => cos(im, tx))), []);
  const probs = useMemo(() => {
    const logits = M[row].map((s) => s / temp);
    const mx = Math.max(...logits);
    const ex = logits.map((l) => Math.exp(l - mx));
    const z = ex.reduce((a, b) => a + b, 0);
    return ex.map((e) => e / z);
  }, [M, row, temp]);
  const pred = probs.indexOf(Math.max(...probs));
  const correct = pred === row;
  const diagAcc = M.filter((r, i) => r.indexOf(Math.max(...r)) === i).length / CONCEPTS.length;

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] text-muted">cosine similarity: {CONCEPTS.length} images (rows) × {CONCEPTS.length} captions (cols). Contrastive training pushes the <span className="text-accent">diagonal</span> up and the rest down.</p>
      <div className="mt-2 overflow-x-auto">
        <table className="text-[10px]">
          <thead><tr><th /> {CONCEPTS.map((c) => <th key={c} className="px-1 pb-1 font-mono text-muted">{`"${c}"`}</th>)}</tr></thead>
          <tbody>
            {M.map((r, i) => (
              <tr key={i} onClick={() => setRow(i)} style={{ cursor: "pointer" }}>
                <td className={`pr-1 text-right font-mono ${i === row ? "font-bold text-accent" : "text-muted"}`}>🖼{CONCEPTS[i]}</td>
                {r.map((s, j) => {
                  const on = i === j;
                  return <td key={j} className="p-0"><div className="m-0.5 flex h-7 w-9 items-center justify-center rounded font-mono" style={{ background: `color-mix(in srgb, ${on ? "#5de0e6" : "#8a97a6"} ${Math.max(0, s) * 90}%, var(--surface-2))`, color: s > 0.6 ? "#062430" : "var(--muted)", outline: i === row && j === pred ? "2px solid #a6d98b" : "none" }}>{s.toFixed(2)}</div></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <label className="mt-2 flex items-center gap-2 text-xs text-muted">softmax temperature
        <input type="range" min={0.02} max={0.5} step={0.02} value={temp} onChange={(e) => setTemp(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" /><span className="w-9 text-right font-mono text-foreground">{temp.toFixed(2)}</span></label>

      <p className="mt-2 text-[11px] font-semibold text-muted">zero-shot classification of 🖼{CONCEPTS[row]} (row softmax → caption probabilities)</p>
      <div className="mt-1 space-y-1">
        {probs.map((p, j) => (
          <div key={j} className="flex items-center gap-2 text-[11px]">
            <span className="w-16 shrink-0 font-mono" style={{ color: j === pred ? "var(--foreground)" : "var(--muted)" }}>{`"${CONCEPTS[j]}"`}</span>
            <div className="h-2 flex-1 overflow-hidden rounded bg-surface-2"><div className="h-full rounded" style={{ width: `${p * 100}%`, background: j === pred ? "var(--accent)" : "var(--border)" }} /></div>
            <span className="w-9 text-right font-mono text-foreground">{(p * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>
      <div className="mt-2 rounded-lg border border-accent/30 bg-accent/5 p-2 text-xs">
        predicted caption: <span className="font-semibold text-foreground">&quot;{CONCEPTS[pred]}&quot;</span> {correct ? <span className="text-[#4c9a2a]">✓</span> : <span className="text-danger">✗</span>} · matrix diagonal accuracy {(diagAcc * 100).toFixed(0)}%
      </div>
      <p className="mt-2 text-xs text-muted">This is how CLIP does <strong className="text-foreground">zero-shot</strong> vision with no task-specific training: embed the image, embed candidate captions, and pick the most similar. Lowering the temperature sharpens the choice; confusable concepts (dog/cat) show real off-diagonal similarity.</p>
    </div>
  );
}
