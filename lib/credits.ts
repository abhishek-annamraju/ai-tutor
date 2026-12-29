"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * The Discovery Credits economy. Credits count genuine learning progress. Every lesson is free, so there
 * is currently nothing to redeem them on (lib/pricing.ts keeps the redemption maths). The pure reducers below are React-free and unit-tested; the
 * Zustand store wraps them and persists to localStorage. Every earn is idempotent via a persisted
 * `awarded` key set, so refreshes, repeat submissions, and already-completed content never double-pay.
 */

export type CreditReason =
  | "lesson"
  | "challenge"
  | "interview"
  | "subdomain"
  | "daily-bonus"
  | "checkpoint"
  | "track"
  | "redemption";

export type CreditTransaction = {
  id: string;
  /** idempotency key — a reason can only ever be awarded once per key */
  key: string;
  kind: CreditReason;
  /** positive to earn, negative to redeem */
  amount: number;
  label: string;
  at: number;
};

export type CreditsState = {
  transactions: CreditTransaction[];
  /** keys already awarded — the anti-farming ledger */
  awarded: Record<string, true>;
  /** local-date key -> distinct subdomain slugs completed that day (for the 5-in-a-day bonus) */
  dailyByDate: Record<string, string[]>;
};

/** Fixed credit values for each earn reason. */
export const CREDIT_AMOUNTS: Record<Exclude<CreditReason, "redemption">, number> = {
  lesson: 3,
  challenge: 1,
  interview: 1,
  subdomain: 2,
  "daily-bonus": 10,
  checkpoint: 5,
  track: 25,
};

/** Learner-facing description of how credits are earned (drives the credits panel). */
export const CREDIT_RULES: { label: string; amount: number }[] = [
  { label: "Mark a topic understood", amount: 3 },
  { label: "Correct challenge question", amount: 1 },
  { label: "Correct interview question", amount: 1 },
  { label: "Complete a sub-domain", amount: 2 },
  { label: "Pass a checkpoint", amount: 5 },
  { label: "5 sub-domains in one day", amount: 10 },
  { label: "Complete an entire track", amount: 25 },
];

/** The number of sub-domains that must be completed in one day to earn the bonus. */
export const DAILY_BONUS_THRESHOLD = 5;

export const emptyCreditsState = (): CreditsState => ({ transactions: [], awarded: {}, dailyByDate: {} });

export function computeBalance(transactions: CreditTransaction[]): number {
  return transactions.reduce((sum, t) => sum + t.amount, 0);
}

let seq = 0;
function txId(at: number): string {
  seq += 1;
  return `${at.toString(36)}-${seq.toString(36)}`;
}

export type AwardInput = { key: string; kind: CreditReason; amount: number; label: string; at?: number };

/**
 * Idempotently append an earn transaction. Returns the (possibly unchanged) state and the granted
 * transaction, or `granted: null` if the key was already awarded or the amount is non-positive.
 */
export function applyAward(state: CreditsState, input: AwardInput): { state: CreditsState; granted: CreditTransaction | null } {
  if (input.amount <= 0 || state.awarded[input.key]) return { state, granted: null };
  const at = input.at ?? Date.now();
  const tx: CreditTransaction = { id: txId(at), key: input.key, kind: input.kind, amount: input.amount, label: input.label, at };
  return {
    state: {
      ...state,
      transactions: [...state.transactions, tx],
      awarded: { ...state.awarded, [input.key]: true },
    },
    granted: tx,
  };
}

/**
 * Record a redemption (a negative transaction). Guards against over-spending and non-positive amounts,
 * so the balance can never go negative. Returns `ok: false` and the unchanged state on an invalid spend.
 */
export function recordRedemption(
  state: CreditsState,
  input: { amount: number; label: string; at?: number; key?: string }
): { state: CreditsState; ok: boolean } {
  const amount = Math.floor(input.amount);
  if (amount <= 0 || amount > computeBalance(state.transactions)) return { state, ok: false };
  const at = input.at ?? Date.now();
  const tx: CreditTransaction = {
    id: txId(at),
    key: input.key ?? `redemption:${at}`,
    kind: "redemption",
    amount: -amount,
    label: input.label,
    at,
  };
  return { state: { ...state, transactions: [...state.transactions, tx] }, ok: true };
}

/** A local YYYY-MM-DD key for grouping daily activity. */
export function dateKey(at: number = Date.now()): string {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Register that a sub-domain was completed today, and award the +10 daily bonus once 5 distinct
 * sub-domains complete on the same local day. Idempotent per (day, subdomain) and per day for the bonus.
 */
export function registerDailySubdomain(
  state: CreditsState,
  subdomainSlug: string,
  at: number = Date.now()
): { state: CreditsState; granted: CreditTransaction | null } {
  const dk = dateKey(at);
  const today = state.dailyByDate[dk] ?? [];
  if (today.includes(subdomainSlug)) return { state, granted: null }; // already counted today
  const nextToday = [...today, subdomainSlug];
  const next: CreditsState = { ...state, dailyByDate: { ...state.dailyByDate, [dk]: nextToday } };
  if (nextToday.length >= DAILY_BONUS_THRESHOLD) {
    const res = applyAward(next, {
      key: `daily-bonus:${dk}`,
      kind: "daily-bonus",
      amount: CREDIT_AMOUNTS["daily-bonus"],
      label: `${DAILY_BONUS_THRESHOLD} sub-domains in a day`,
      at,
    });
    return { state: res.state, granted: res.granted };
  }
  return { state: next, granted: null };
}

// ————————————————————————————— feedback (ephemeral, non-persisted) —————————————————————————————

type CreditFeedback = { amount: number; label: string; nonce: number } | null;
type FeedbackStore = { latest: CreditFeedback; show: (amount: number, label: string) => void; clear: () => void };
export const useCreditFeedback = create<FeedbackStore>((set) => ({
  latest: null,
  show: (amount, label) => set((s) => ({ latest: { amount, label, nonce: (s.latest?.nonce ?? 0) + 1 } })),
  clear: () => set({ latest: null }),
}));

// ————————————————————————————— persisted store —————————————————————————————

type CreditsStore = CreditsState & {
  /** Idempotent earn using the fixed amount for the reason (or an override). Fires feedback if granted. */
  award: (kind: Exclude<CreditReason, "redemption">, key: string, label: string, amount?: number) => boolean;
  /** Complete a sub-domain: +2 (once) and register the daily-bonus tracker (+10 at 5/day). */
  completeSubdomain: (subdomainSlug: string, subdomainName: string) => void;
  /** Complete a track: +25 (once). */
  completeTrack: (track: string) => void;
  /** Redeem credits (preview-only in the current UI; guarded + tested). */
  redeem: (amount: number, label: string) => boolean;
  balance: () => number;
};

export const useCreditsStore = create<CreditsStore>()(
  persist(
    (set, get) => ({
      ...emptyCreditsState(),
      balance: () => computeBalance(get().transactions),
      award: (kind, key, label, amount) => {
        const amt = amount ?? CREDIT_AMOUNTS[kind];
        const res = applyAward(get(), { key, kind, amount: amt, label });
        if (res.granted) {
          set({ transactions: res.state.transactions, awarded: res.state.awarded });
          useCreditFeedback.getState().show(res.granted.amount, res.granted.label);
        }
        return !!res.granted;
      },
      completeSubdomain: (subdomainSlug, subdomainName) => {
        const first = applyAward(get(), {
          key: `subdomain:${subdomainSlug}`,
          kind: "subdomain",
          amount: CREDIT_AMOUNTS.subdomain,
          label: `Completed ${subdomainName}`,
        });
        let next = first.state;
        const daily = registerDailySubdomain(next, subdomainSlug);
        next = daily.state;
        if (first.granted || daily.granted) {
          set({ transactions: next.transactions, awarded: next.awarded, dailyByDate: next.dailyByDate });
          if (first.granted) useCreditFeedback.getState().show(first.granted.amount, first.granted.label);
          if (daily.granted) useCreditFeedback.getState().show(daily.granted.amount, daily.granted.label);
        } else {
          // still persist the daily tracker even if no credit was granted
          set({ dailyByDate: next.dailyByDate });
        }
      },
      completeTrack: (track) => {
        const res = applyAward(get(), { key: `track:${track}`, kind: "track", amount: CREDIT_AMOUNTS.track, label: `Completed the ${track} track` });
        if (res.granted) {
          set({ transactions: res.state.transactions, awarded: res.state.awarded });
          useCreditFeedback.getState().show(res.granted.amount, res.granted.label);
        }
      },
      redeem: (amount, label) => {
        const res = recordRedemption(get(), { amount, label });
        if (res.ok) set({ transactions: res.state.transactions });
        return res.ok;
      },
    }),
    {
      name: "learning-lab-credits",
      // Safe under SSR/node (tests): no-op storage when window is absent.
      storage: createJSONStorage(() => (typeof window !== "undefined" ? window.localStorage : undefined) as Storage),
      partialize: (s) => ({ transactions: s.transactions, awarded: s.awarded, dailyByDate: s.dailyByDate }),
    }
  )
);
