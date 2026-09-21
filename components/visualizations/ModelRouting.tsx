"use client";

import { useMemo, useState } from "react";

/**
 * LLMOps-foundations playground — a real production routing calculator. A traffic mix of easy/medium/
 * hard queries is served under four policies (all-premium, all-cheap, cascade, router) and the real
 * cost, mean latency, and weighted quality are computed for each so the trade-off is visible. `focus`
 * only shifts the framing (cost vs governance vs production).
 */

type Tier = "easy" | "medium" | "hard";
const TIERS: Tier[] = ["easy", "medium", "hard"];

// per-1k-request cost ($), latency (ms), and quality by tier — two models
const CHEAP = { cost: 0.5, latency: 300, q: { easy: 0.95, medium: 0.74, hard: 0.42 } as Record<Tier, number> };
const PREM = { cost: 5.0, latency: 900, q: { easy: 0.98, medium: 0.95, hard: 0.86 } as Record<Tier, number> };

type Metrics = { cost: number; latency: number; quality: number };

function computePolicy(policy: string, mix: Record<Tier, number>): Metrics {
  const tot = TIERS.reduce((s, t) => s + mix[t], 0) || 1;
  const w = (t: Tier) => mix[t] / tot;
  let cost = 0, latency = 0, quality = 0;
  for (const t of TIERS) {
    const frac = w(t);
    if (policy === "all-cheap") { cost += frac * CHEAP.cost; latency += frac * CHEAP.latency; quality += frac * CHEAP.q[t]; }
    else if (policy === "all-premium") { cost += frac * PREM.cost; latency += frac * PREM.latency; quality += frac * PREM.q[t]; }
    else if (policy === "cascade") {
      // always run cheap; escalate to premium when cheap quality is weak (medium/hard)
      const escalate = t !== "easy";
      cost += frac * (CHEAP.cost + (escalate ? PREM.cost : 0));
      latency += frac * (CHEAP.latency + (escalate ? PREM.latency : 0));
      quality += frac * (escalate ? PREM.q[t] : CHEAP.q[t]);
    } else { // router: send easy→cheap, medium/hard→premium (one model each)
      const usePrem = t !== "easy";
      const m = usePrem ? PREM : CHEAP;
      cost += frac * m.cost; latency += frac * m.latency; quality += frac * m.q[t];
    }
  }
  return { cost, latency, quality };
}

const POLICIES = ["all-cheap", "all-premium", "cascade", "router"] as const;
const LABEL: Record<string, string> = { "all-cheap": "All-cheap", "all-premium": "All-premium", cascade: "Cascade", router: "Router" };

export default function ModelRouting({ focus = "routing" }: { focus?: string }) {
  const [mix, setMix] = useState<Record<Tier, number>>({ easy: 50, medium: 30, hard: 20 });
  const [policy, setPolicy] = useState<string>(focus === "governance" || focus === "responsible-ai" ? "router" : "cascade");
  const all = useMemo(() => Object.fromEntries(POLICIES.map((p) => [p, computePolicy(p, mix)])) as Record<string, Metrics>, [mix]);
  const maxCost = Math.max(...POLICIES.map((p) => all[p].cost));
  const maxLat = Math.max(...POLICIES.map((p) => all[p].latency));

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] font-semibold text-muted">traffic mix (share of queries by difficulty)</p>
      <div className="mt-1 space-y-1.5">
        {TIERS.map((t) => (
          <label key={t} className="flex items-center gap-2 text-xs text-muted">
            <span className="w-16 capitalize">{t}</span>
            <input type="range" min={0} max={100} value={mix[t]} onChange={(e) => setMix((m) => ({ ...m, [t]: +e.target.value }))} className="flex-1 accent-[color:var(--accent)]" />
            <span className="w-8 text-right font-mono text-foreground">{mix[t]}</span>
          </label>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-1">
        {POLICIES.map((p) => (
          <button key={p} type="button" onClick={() => setPolicy(p)} className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${p === policy ? "bg-accent text-[#062430]" : "bg-surface-2 text-muted hover:text-foreground"}`}>{LABEL[p]}</button>
        ))}
      </div>

      <p className="mt-3 text-[11px] font-semibold text-muted">policy comparison (per 1,000 requests)</p>
      <div className="mt-1 space-y-2">
        {POLICIES.map((p) => {
          const m = all[p]; const sel = p === policy;
          return (
            <div key={p} className={`rounded-lg border p-2 ${sel ? "border-accent/50 bg-accent/5" : "border-border"}`}>
              <div className="flex items-center justify-between text-xs">
                <span className={`font-semibold ${sel ? "text-foreground" : "text-muted"}`}>{LABEL[p]}</span>
                <span className="font-mono text-foreground">${m.cost.toFixed(2)} · {Math.round(m.latency)}ms · Q {(m.quality * 100).toFixed(1)}%</span>
              </div>
              <div className="mt-1 grid grid-cols-3 gap-2">
                <Bar label="cost" v={m.cost / maxCost} tone="#f3b562" />
                <Bar label="latency" v={m.latency / maxLat} tone="#7adcf2" />
                <Bar label="quality" v={m.quality} tone="#a6d98b" />
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-muted">There&apos;s no free lunch: all-premium maximizes quality at the highest cost/latency, all-cheap is fastest and cheapest but weak on hard queries. A <strong className="text-foreground">router</strong> or <strong className="text-foreground">cascade</strong> spends the expensive model only where it pays off — the core of running LLMs affordably in production.</p>
    </div>
  );
}

function Bar({ label, v, tone }: { label: string; v: number; tone: string }) {
  return (
    <div>
      <div className="mb-0.5 text-[9px] uppercase tracking-wide text-muted">{label}</div>
      <div className="h-2 overflow-hidden rounded bg-surface-2"><div className="h-full rounded" style={{ width: `${Math.max(0, Math.min(1, v)) * 100}%`, background: tone }} /></div>
    </div>
  );
}
