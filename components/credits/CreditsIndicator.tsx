"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CREDIT_RULES, computeBalance, useCreditsStore } from "@/lib/credits";
import { CREDITS_PER_RUPEE, creditsToRupees } from "@/lib/pricing";
import { useHasMounted } from "@/lib/useHasMounted";

/**
 * Persistent Discovery Credits indicator for the nav: a pill showing the balance that opens a panel
 * (balance, ≈₹ value, progress toward the next ₹1, how credits are earned, recent transactions).
 * Mount-gated for SSR safety and rehydrated on cross-tab storage changes.
 */
export function CreditsIndicator() {
  const mounted = useHasMounted();
  const transactions = useCreditsStore((s) => s.transactions);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Keep in sync when another tab earns/spends credits.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "learning-lab-credits") useCreditsStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const balance = mounted ? computeBalance(transactions) : 0;
  const rupees = creditsToRupees(balance);
  const toNext = CREDITS_PER_RUPEE - (balance % CREDITS_PER_RUPEE || CREDITS_PER_RUPEE); // credits until next ₹1
  const progressPct = ((balance % CREDITS_PER_RUPEE) / CREDITS_PER_RUPEE) * 100;
  const recent = [...transactions].slice(-6).reverse();

  return (
    <div ref={ref} data-tour="credits" className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Discovery Credits: ${balance}. Open credits panel`}
        className="flex items-center gap-1.5 rounded-full border border-accent/40 bg-surface px-3 py-1.5 text-sm font-semibold text-foreground transition-colors hover:border-accent/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        suppressHydrationWarning
      >
        <span aria-hidden="true" className="text-accent">◈</span>
        <span suppressHydrationWarning>{balance}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Discovery Credits"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(20rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-border bg-surface shadow-xl"
        >
          <div className="border-b border-border p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Discovery Credits</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-foreground">◈ {balance}</span>
              <span className="text-sm text-muted">≈ ₹{rupees}</span>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-[11px] text-muted">
                <span>Progress to next ₹1</span>
                <span>{toNext} credit{toNext === 1 ? "" : "s"} to go</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
            <Link href="/pricing" onClick={() => setOpen(false)} className="mt-3 inline-block text-xs font-semibold text-accent hover:underline">
              Redeem on a plan → (up to 50% off)
            </Link>
          </div>

          <div className="border-b border-border p-4">
            <p className="mb-2 text-xs font-semibold text-foreground">How you earn credits</p>
            <ul className="space-y-1">
              {CREDIT_RULES.map((r) => (
                <li key={r.label} className="flex items-center justify-between text-xs text-muted">
                  <span>{r.label}</span>
                  <span className="font-semibold text-foreground">+{r.amount}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4">
            <p className="mb-2 text-xs font-semibold text-foreground">Recent activity</p>
            {recent.length === 0 ? (
              <p className="text-xs text-muted">No credits yet — answer a challenge or finish a topic to start your expedition ledger.</p>
            ) : (
              <ul className="space-y-1.5">
                {recent.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-muted">{t.label}</span>
                    <span className={`shrink-0 font-semibold ${t.amount >= 0 ? "text-accent" : "text-danger"}`}>
                      {t.amount >= 0 ? "+" : ""}{t.amount}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
