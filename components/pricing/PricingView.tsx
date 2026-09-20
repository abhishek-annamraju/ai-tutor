"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PLANS, applyCredits, bundleSavings, getPlan, type PlanId } from "@/lib/pricing";
import { computeBalance, useCreditsStore } from "@/lib/credits";
import { useHasMounted } from "@/lib/useHasMounted";

/**
 * Pricing + checkout-ready UX. Discovery Credits auto-apply the maximum eligible discount (capped at
 * 50% of the price); the learner can dial the amount down. This is a preview — there is no payment
 * processing, and credits are never deducted here.
 */
export function PricingView() {
  const mounted = useHasMounted();
  const transactions = useCreditsStore((s) => s.transactions);
  const balance = mounted ? computeBalance(transactions) : 0;

  const [selected, setSelected] = useState<PlanId>("single");
  // requestedCredits: undefined = auto-apply the max eligible
  const [requested, setRequested] = useState<number | undefined>(undefined);

  const plan = getPlan(selected);
  const app = applyCredits(plan.priceRupees, balance, requested);

  function pick(id: PlanId) {
    setSelected(id);
    setRequested(undefined); // re-auto-apply for the new plan
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Fund the expedition</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Unlock more of Nivara</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Every track is a region of the world. Redeem the Discovery Credits you earn by learning for up to
        <b className="text-foreground"> 50% off</b> any plan — you have <span className="font-semibold text-accent" suppressHydrationWarning>◈ {balance}</span> (≈ ₹{Math.floor(balance / 5)}).
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {PLANS.map((p) => {
          const on = p.id === selected;
          const savings = bundleSavings(p);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => pick(p.id)}
              aria-pressed={on}
              className={`rounded-2xl border p-5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                on ? "border-accent bg-accent/5 shadow-[0_0_0_1px_var(--accent)]" : "border-border bg-surface/60 hover:border-accent/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{p.name}</h2>
                {p.id === "all" && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">Best value</span>}
              </div>
              <p className="mt-2 text-3xl font-semibold text-foreground">₹{p.priceRupees}</p>
              <p className="text-xs text-muted">{p.access}</p>
              <p className="mt-3 text-sm text-muted">{p.tagline}</p>
              <p className="mt-2 text-xs text-muted">{p.tracks} track{p.tracks === 1 ? "" : "s"}</p>
              {savings > 0 && (
                <p className="mt-2 text-xs font-semibold text-success">Save ₹{savings} vs single tracks</p>
              )}
            </button>
          );
        })}
      </div>

      {/* checkout summary */}
      <motion.div layout className="mt-8 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Checkout — {plan.name}</h2>

        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_260px]">
          <div>
            <div className="rounded-xl border border-border bg-surface-2/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Discovery Credits</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold text-accent" suppressHydrationWarning>◈ {balance}</span>
                <span className="text-sm text-muted">≈ ₹{Math.floor(balance / 5)} · 5 credits = ₹1</span>
              </div>
              <p className="mt-3 text-sm text-foreground">
                Use <b>{app.creditsUsed}</b> credits → <b className="text-success">₹{app.discountRupees} off</b>
              </p>
              <label className="mt-3 block text-xs text-muted">
                Credits to apply (max {app.maxUsableCredits})
                <input
                  type="range"
                  min={0}
                  max={app.maxUsableCredits}
                  step={5}
                  value={app.creditsUsed}
                  onChange={(e) => setRequested(+e.target.value)}
                  disabled={app.maxUsableCredits === 0}
                  className="mt-1 w-full accent-[color:var(--accent)] disabled:opacity-50"
                  aria-label="Credits to apply"
                />
              </label>
              <p className="mt-1 text-[11px] text-muted">Maximum 50% discount (₹{app.capRupees} on this plan). Credits can never make a purchase free.</p>
            </div>
          </div>

          <div className="rounded-xl border border-border p-4">
            <Row label="Original price" value={`₹${plan.priceRupees}`} />
            <Row label="Credit discount" value={`− ₹${app.discountRupees}`} accent />
            <div className="my-2 border-t border-border" />
            <Row label="Payable" value={`₹${app.payableRupees}`} big />
            <button
              type="button"
              className="mt-4 w-full rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-[#062430] transition-transform hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Proceed to checkout
            </button>
            <p className="mt-2 text-center text-[11px] text-muted">
              Demo preview — no payment is processed and your credits are not spent.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Row({ label, value, accent, big }: { label: string; value: string; accent?: boolean; big?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className={`text-sm ${big ? "font-semibold text-foreground" : "text-muted"}`}>{label}</span>
      <span className={`${big ? "text-xl font-semibold text-foreground" : accent ? "text-sm font-semibold text-success" : "text-sm text-foreground"}`}>{value}</span>
    </div>
  );
}
