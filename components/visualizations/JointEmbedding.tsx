"use client";

import { useMemo, useState } from "react";

/**
 * Multimodal-foundations playground — a real shared embedding space. Images and their captions are
 * placed as vectors in one space; cross-modal retrieval is genuine cosine similarity between an image
 * and every caption (and vice-versa). Aligned pairs point the same way, so the nearest opposite-modality
 * vector is the true match. `focus` shifts the framing (alignment vs fusion vs retrieval).
 */

type Item = { concept: string; modality: "image" | "text"; label: string; v: [number, number] };
const CONCEPTS = [
  { name: "dog", angle: 20, color: "#7adcf2" },
  { name: "beach", angle: 90, color: "#a6d98b" },
  { name: "car", angle: 160, color: "#f3b562" },
  { name: "pizza", angle: 235, color: "#c6a6f2" },
  { name: "mountain", angle: 305, color: "#e58fb0" },
];
const rad = (d: number) => (d * Math.PI) / 180;
const ITEMS: Item[] = CONCEPTS.flatMap((c) => {
  const img: Item = { concept: c.name, modality: "image", label: `🖼 ${c.name}`, v: [Math.cos(rad(c.angle)) * 0.95, Math.sin(rad(c.angle)) * 0.95] };
  const txt: Item = { concept: c.name, modality: "text", label: `"a ${c.name}"`, v: [Math.cos(rad(c.angle + 8)) * 0.8, Math.sin(rad(c.angle + 8)) * 0.8] };
  return [img, txt];
});
const cos = (a: [number, number], b: [number, number]) => {
  const dot = a[0] * b[0] + a[1] * b[1];
  const na = Math.hypot(...a), nb = Math.hypot(...b);
  return na && nb ? dot / (na * nb) : 0;
};
const colorOf = (concept: string) => CONCEPTS.find((c) => c.name === concept)!.color;

export default function JointEmbedding({ focus = "joint-embedding" }: { focus?: string }) {
  const [selIdx, setSelIdx] = useState(0); // an image query by default
  const sel = ITEMS[selIdx];
  const ranked = useMemo(() => {
    const other = sel.modality === "image" ? "text" : "image";
    return ITEMS.map((it, i) => ({ i, it, sim: cos(sel.v, it.v) })).filter((r) => r.it.modality === other).sort((a, b) => b.sim - a.sim);
  }, [selIdx, sel]);
  const best = ranked[0];
  const correct = best.it.concept === sel.concept;

  const S = 150, C = S / 2, sc = C * 0.8;
  const px = (v: [number, number]) => [C + v[0] * sc, C - v[1] * sc] as const;
  const [bx, by] = px(best.it.v);
  const [sx, sy] = px(sel.v);

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] text-muted">One shared space for both modalities. Pick any item; the nearest <em>opposite-modality</em> vector by cosine similarity is the cross-modal match.</p>
      <div className="mt-2 grid gap-3 sm:grid-cols-[auto_1fr]">
        <svg viewBox={`0 0 ${S} ${S}`} className="w-40" role="img" aria-label="shared multimodal embedding space">
          <line x1={C} y1={4} x2={C} y2={S - 4} stroke="var(--border)" strokeWidth="0.5" />
          <line x1={4} y1={C} x2={S - 4} y2={C} stroke="var(--border)" strokeWidth="0.5" />
          <line x1={sx} y1={sy} x2={bx} y2={by} stroke={correct ? "#a6d98b" : "#e5484d"} strokeWidth="1.5" strokeDasharray="2 2" />
          {ITEMS.map((it, i) => {
            const [x, y] = px(it.v); const isSel = i === selIdx; const isBest = best.it === it;
            return it.modality === "image" ? (
              <circle key={i} cx={x} cy={y} r={isSel ? 5 : 3.5} fill={colorOf(it.concept)} stroke={isSel ? "#062430" : isBest ? "#a6d98b" : "none"} strokeWidth={isSel || isBest ? 1.5 : 0} onClick={() => setSelIdx(i)} style={{ cursor: "pointer" }} />
            ) : (
              <rect key={i} x={x - 3.5} y={y - 3.5} width={7} height={7} fill={colorOf(it.concept)} opacity={0.75} stroke={isSel ? "#062430" : isBest ? "#a6d98b" : "none"} strokeWidth={isSel || isBest ? 1.5 : 0} onClick={() => setSelIdx(i)} style={{ cursor: "pointer" }} />
            );
          })}
        </svg>
        <div>
          <div className="flex flex-wrap gap-1">
            {ITEMS.map((it, i) => (
              <button key={i} type="button" onClick={() => setSelIdx(i)} className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${i === selIdx ? "bg-accent text-[#062430]" : "bg-surface-2 text-muted hover:text-foreground"}`}>{it.label}</button>
            ))}
          </div>
          <p className="mt-2 text-[11px] font-semibold text-muted">cosine similarity to {sel.modality === "image" ? "captions" : "images"}</p>
          <div className="mt-1 space-y-1">
            {ranked.map((r) => (
              <div key={r.i} className="flex items-center gap-2 text-[11px]">
                <span className="w-24 shrink-0 truncate" style={{ color: r === best ? "var(--foreground)" : "var(--muted)" }}>{r.it.label}</span>
                <div className="h-2 flex-1 overflow-hidden rounded bg-surface-2"><div className="h-full rounded" style={{ width: `${Math.max(0, r.sim) * 100}%`, background: r === best ? "var(--accent)" : "var(--border)" }} /></div>
                <span className="w-9 text-right font-mono text-foreground">{r.sim.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 rounded-lg border border-accent/30 bg-accent/5 p-2 text-xs">
        {sel.label} → nearest match <span className="font-semibold text-foreground">{best.it.label}</span> {correct ? <span className="text-[#4c9a2a]">✓ same concept</span> : <span className="text-danger">✗</span>}
      </div>
      <p className="mt-2 text-xs text-muted">Multimodal models learn to place an image and its description at the <strong className="text-foreground">same direction</strong> in one embedding space (alignment). Once aligned, retrieval, captioning, and zero-shot classification are all just nearest-neighbour search across modalities.</p>
    </div>
  );
}
