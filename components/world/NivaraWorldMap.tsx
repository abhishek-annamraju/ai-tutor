"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import type { District } from "@/lib/districts";
import { MASTERY_THRESHOLD, useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";

/** Deterministic constellation position for a district node (loose 6-column grid + jitter). */
function nodePos(i: number): { left: number; top: number } {
  const cols = 6;
  const col = i % cols;
  const row = Math.floor(i / cols);
  const jitterX = ((i * 37) % 7) - 3;
  const jitterY = ((i * 53) % 7) - 3;
  return { left: 8 + col * 15.2 + jitterX, top: 20 + row * 26 + jitterY };
}

/** A tiny frosted structure glyph, tinted by how alive the district is. */
function Glyph({ tone }: { tone: "core" | "active" | "frozen" }) {
  const fill = tone === "core" ? "#5de0e6" : tone === "active" ? "#a7d6e2" : "#5c7784";
  const cap = tone === "frozen" ? "#33505e" : "#d9f2f5";
  return (
    <svg width="30" height="26" viewBox="0 0 30 26" aria-hidden="true">
      <ellipse cx="15" cy="22" rx="12" ry="3.2" fill="#0b1d2a" opacity="0.4" />
      <polygon points="15,4 27,11 15,18 3,11" fill={cap} opacity="0.95" />
      <polygon points="3,11 15,18 15,25 3,18" fill={fill} opacity="0.85" />
      <polygon points="27,11 15,18 15,25 27,18" fill={fill} opacity="0.6" />
    </svg>
  );
}

function TopicTile({
  topic,
  state,
}: {
  topic: District["topics"][number];
  state: "done" | "building" | "ready" | "reference";
}) {
  const style: Record<string, { border: string; bg: string; dot: string; label: string }> = {
    done: { border: "rgba(120,191,163,0.6)", bg: "rgba(120,191,163,0.12)", dot: "#78bfa3", label: "operational" },
    building: { border: "rgba(93,224,230,0.6)", bg: "rgba(93,224,230,0.1)", dot: "#5de0e6", label: "building" },
    ready: { border: "rgba(130,200,216,0.45)", bg: "rgba(130,200,216,0.08)", dot: "#82c8d8", label: "ready to build" },
    reference: { border: "rgba(33,68,90,0.9)", bg: "rgba(11,31,46,0.5)", dot: "#5c7784", label: "surveyed" },
  };
  const s = style[state];
  const inner = (
    <div
      className="flex h-full flex-col gap-1 rounded-lg border p-2.5 transition-transform"
      style={{ borderColor: s.border, background: s.bg }}
    >
      <div className="flex items-center gap-1.5">
        <span className="size-1.5 shrink-0 rounded-full" style={{ background: s.dot }} />
        <span className="truncate text-[12px] font-medium text-foreground">{topic.topic}</span>
      </div>
      <span className="truncate text-[10px] text-muted">{topic.subdomain}</span>
      <span className="mt-auto text-[10px]" style={{ color: s.dot }}>
        {s.label}
      </span>
    </div>
  );
  if (topic.slug) {
    return (
      <Link href={`/learn/${topic.slug}`} className="block hover:-translate-y-0.5">
        {inner}
      </Link>
    );
  }
  return <div title="Reference — a full lesson lands here as Nivara grows">{inner}</div>;
}

export function NivaraWorldMap({ districts }: { districts: District[] }) {
  const mounted = useHasMounted();
  const concepts = useMasteryStore((s) => s.concepts);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const enriched = useMemo(
    () =>
      districts.map((d) => {
        const curatedDone = mounted
          ? d.curatedSlugs.filter((slug) => (concepts[slug]?.overall ?? 0) >= MASTERY_THRESHOLD).length
          : 0;
        const curatedTotal = d.curatedSlugs.length;
        const tone: "core" | "active" | "frozen" = curatedTotal === 0 ? "frozen" : curatedDone > 0 ? "core" : "active";
        return { ...d, curatedDone, curatedTotal, tone };
      }),
    [districts, concepts, mounted]
  );

  const selected = enriched.find((d) => d.id === selectedId) ?? null;

  return (
    <div className="rounded-2xl border border-border bg-surface/60">
      <AnimatePresence mode="wait">
        {!selected ? (
          <motion.div
            key="world"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative overflow-hidden rounded-2xl"
          >
            <div className="relative aspect-[1200/620] w-full">
              <svg viewBox="0 0 1200 620" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                  <linearGradient id="wmSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#071522" />
                    <stop offset="60%" stopColor="#0b2033" />
                    <stop offset="100%" stopColor="#123246" />
                  </linearGradient>
                  <radialGradient id="wmAurora" cx="50%" cy="30%" r="60%">
                    <stop offset="0%" stopColor="#5de0e6" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#5de0e6" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect x="0" y="0" width="1200" height="620" fill="url(#wmSky)" />
                <ellipse cx="600" cy="150" rx="620" ry="260" fill="url(#wmAurora)" />
                {STARS.map((s, i) => (
                  <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#eaf4f7" opacity={s.o} />
                ))}
                {/* faint ice sheet */}
                <path d="M0,430 Q300,405 600,425 T1200,415 L1200,620 L0,620 Z" fill="#0e2a3b" opacity="0.6" />
              </svg>

              <div className="absolute left-4 top-4 z-10">
                <p className="text-xs uppercase tracking-wide text-muted">Nivara · world survey</p>
                <p className="text-sm text-foreground">
                  {enriched.length} districts · {districts.reduce((n, d) => n + d.topicCount, 0).toLocaleString()} sites
                </p>
              </div>

              {enriched.map((d, i) => {
                const pos = nodePos(i);
                return (
                  <button
                    key={d.id}
                    onClick={() => setSelectedId(d.id)}
                    className="group absolute z-10 flex w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center"
                    style={{ left: `${pos.left + 6}%`, top: `${pos.top}%` }}
                  >
                    <span
                      className="grid size-12 place-items-center rounded-full border transition-transform group-hover:scale-110"
                      style={{
                        borderColor: d.tone === "frozen" ? "rgba(33,68,90,0.9)" : "rgba(130,200,216,0.6)",
                        background: d.tone === "core" ? "rgba(93,224,230,0.12)" : "rgba(15,38,55,0.85)",
                        boxShadow: d.tone === "core" ? "0 0 18px -4px rgba(93,224,230,0.6)" : "none",
                      }}
                    >
                      <Glyph tone={d.tone} />
                    </span>
                    <span className="max-w-[120px] truncate text-[11px] font-medium text-foreground">{d.name}</span>
                    <span className="text-[10px]" style={{ color: d.curatedTotal > 0 ? "#82c8d8" : "#5c7784" }}>
                      {d.curatedTotal > 0 ? `${d.curatedDone}/${d.curatedTotal} online` : `${d.topicCount} to survey`}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div key="district" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <button onClick={() => setSelectedId(null)} className="text-sm text-accent hover:underline">
                  ← World survey
                </button>
                <h3 className="mt-1 text-lg font-semibold">{selected.name}</h3>
                <p className="text-sm text-muted">
                  {selected.topicCount.toLocaleString()} sites · {selected.subdomainCount} sectors ·{" "}
                  {selected.curatedTotal > 0 ? `${selected.curatedDone}/${selected.curatedTotal} systems online` : "survey only — lessons landing soon"}
                </p>
              </div>
            </div>
            <div className="grid max-h-[520px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4">
              {selected.topics.map((t) => {
                let state: "done" | "building" | "ready" | "reference" = "reference";
                if (t.slug) {
                  const overall = mounted ? concepts[t.slug]?.overall ?? 0 : 0;
                  state = overall >= MASTERY_THRESHOLD ? "done" : overall > 0 ? "building" : "ready";
                }
                return <TopicTile key={t.id} topic={t} state={state} />;
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const STARS = [
  { x: 80, y: 50, r: 1.4, o: 0.8 },
  { x: 220, y: 90, r: 1, o: 0.6 },
  { x: 360, y: 40, r: 1.5, o: 0.9 },
  { x: 520, y: 70, r: 1.1, o: 0.7 },
  { x: 680, y: 36, r: 1.3, o: 0.85 },
  { x: 820, y: 80, r: 1, o: 0.5 },
  { x: 960, y: 50, r: 1.5, o: 0.9 },
  { x: 1100, y: 90, r: 1.1, o: 0.6 },
  { x: 150, y: 170, r: 1, o: 0.5 },
  { x: 600, y: 150, r: 1, o: 0.6 },
  { x: 1040, y: 170, r: 1.1, o: 0.5 },
];
