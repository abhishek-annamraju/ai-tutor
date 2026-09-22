/**
 * Pure, React-free merge of two copies of a learner's progress: the local device's copy and the copy
 * stored in their account (cloud). Used on sign-in so switching devices — or logging in for the first
 * time with local guest progress — never loses work. Every rule is chosen so the merge is a true union
 * that only ever *keeps more* progress, and is commutative/idempotent (merging in either order, or
 * twice, gives the same result). No store or network access here — that lives in SyncProvider.
 */

import type { ConceptMastery } from "@/lib/mastery";
import { computeOverall } from "@/lib/mastery";
import type { CreditTransaction } from "@/lib/credits";
import type { PlanetId } from "@/lib/planets";

/** Mirrors the persisted shape of `useMasteryStore` (name "learning-lab-mastery"). */
export type MasterySlice = {
  concepts: Record<string, ConceptMastery>;
  lastConceptSlug?: string;
  completions: Partial<Record<string, number>>;
};

/** Mirrors the persisted (partialized) shape of `useCreditsStore`. */
export type CreditsSlice = {
  transactions: CreditTransaction[];
  awarded: Record<string, true>;
  dailyByDate: Record<string, string[]>;
};

/** Mirrors the persisted shape of `usePlanetStore` (name "nivara-planet"). */
export type PlanetSlice = { planet: PlanetId; chosen: boolean };

/** Mirrors the persisted (partialized) shape of `useTour`. */
export type TourSlice = { seen: boolean };

/** The whole per-user blob stored in `user_state.data`. */
export type AppState = {
  mastery: MasterySlice;
  credits: CreditsSlice;
  planet: PlanetSlice;
  tour: TourSlice;
};

/** A cloud blob may be empty or partial (jsonb default '{}'), so accept a deep-partial and normalize. */
export type PartialAppState = {
  mastery?: Partial<MasterySlice>;
  credits?: Partial<CreditsSlice>;
  planet?: Partial<PlanetSlice>;
  tour?: Partial<TourSlice>;
};

export function emptyAppState(): AppState {
  return {
    mastery: { concepts: {}, completions: {} },
    credits: { transactions: [], awarded: {}, dailyByDate: {} },
    planet: { planet: "nivara", chosen: false },
    tour: { seen: false },
  };
}

/** Fill any missing slice/field with a safe default so the merge never touches `undefined`. */
export function normalizeAppState(s?: PartialAppState | null): AppState {
  const e = emptyAppState();
  return {
    mastery: {
      concepts: s?.mastery?.concepts ?? e.mastery.concepts,
      completions: s?.mastery?.completions ?? e.mastery.completions,
      lastConceptSlug: s?.mastery?.lastConceptSlug,
    },
    credits: {
      transactions: s?.credits?.transactions ?? e.credits.transactions,
      awarded: s?.credits?.awarded ?? e.credits.awarded,
      dailyByDate: s?.credits?.dailyByDate ?? e.credits.dailyByDate,
    },
    planet: {
      planet: s?.planet?.planet ?? e.planet.planet,
      chosen: s?.planet?.chosen ?? e.planet.chosen,
    },
    tour: { seen: s?.tour?.seen ?? e.tour.seen },
  };
}

function mergeConcept(a: ConceptMastery, b: ConceptMastery): ConceptMastery {
  const dims = {
    understanding: Math.max(a.understanding, b.understanding),
    visualIntuition: Math.max(a.visualIntuition, b.visualIntuition),
    application: Math.max(a.application, b.application),
    checkpoint: Math.max(a.checkpoint, b.checkpoint),
    interview: Math.max(a.interview, b.interview),
  };
  const lastVisited =
    a.lastVisited != null || b.lastVisited != null
      ? Math.max(a.lastVisited ?? 0, b.lastVisited ?? 0)
      : undefined;
  return { ...dims, overall: computeOverall(dims), lastVisited };
}

function mergeMastery(a: MasterySlice, b: MasterySlice): MasterySlice {
  // concepts: element-wise MAX per dimension per slug (progress only ratchets up).
  const concepts: Record<string, ConceptMastery> = {};
  for (const slug of new Set([...Object.keys(a.concepts), ...Object.keys(b.concepts)])) {
    const ca = a.concepts[slug];
    const cb = b.concepts[slug];
    concepts[slug] = ca && cb ? mergeConcept(ca, cb) : (ca ?? cb)!;
  }

  // completions: earliest (MIN) timestamp per slug — the real first-mastered moment, from either device.
  const completions: Partial<Record<string, number>> = {};
  for (const slug of new Set([...Object.keys(a.completions), ...Object.keys(b.completions)])) {
    const ta = a.completions[slug];
    const tb = b.completions[slug];
    completions[slug] = ta != null && tb != null ? Math.min(ta, tb) : (ta ?? tb);
  }

  // lastConceptSlug: whichever candidate was visited more recently in the merged concepts.
  const lastConceptSlug = pickLastConcept(a.lastConceptSlug, b.lastConceptSlug, concepts);

  return { concepts, completions, lastConceptSlug };
}

function pickLastConcept(
  a: string | undefined,
  b: string | undefined,
  concepts: Record<string, ConceptMastery>
): string | undefined {
  if (!a) return b;
  if (!b) return a;
  if (a === b) return a;
  const va = concepts[a]?.lastVisited ?? 0;
  const vb = concepts[b]?.lastVisited ?? 0;
  return vb > va ? b : a;
}

function mergeCredits(a: CreditsSlice, b: CreditsSlice): CreditsSlice {
  // transactions: UNION by idempotency key (earns are idempotent per key; keep the earliest instance).
  const byKey = new Map<string, CreditTransaction>();
  for (const tx of [...a.transactions, ...b.transactions]) {
    const existing = byKey.get(tx.key);
    if (!existing || tx.at < existing.at) byKey.set(tx.key, tx);
  }
  const transactions = [...byKey.values()].sort((x, y) => x.at - y.at);

  // awarded: union (logical OR) of the anti-farming ledger.
  const awarded: Record<string, true> = { ...a.awarded, ...b.awarded };

  // dailyByDate: per date, union of the DISTINCT sub-domain slugs done that day on either device.
  const dailyByDate: Record<string, string[]> = {};
  for (const date of new Set([...Object.keys(a.dailyByDate), ...Object.keys(b.dailyByDate)])) {
    // Sorted so the union is order-independent (slug order carries no meaning — only membership/count).
    dailyByDate[date] = [...new Set([...(a.dailyByDate[date] ?? []), ...(b.dailyByDate[date] ?? [])])].sort();
  }

  return { transactions, awarded, dailyByDate };
}

function mergePlanet(a: PlanetSlice, b: PlanetSlice): PlanetSlice {
  // Prefer whichever side has actually chosen; if both (or neither), the account (b) is canonical.
  if (b.chosen) return { ...b };
  if (a.chosen) return { ...a };
  return { ...b };
}

/**
 * Merge `local` (this device) with `cloud` (the account). Result is deterministic and order-independent
 * for the union rules; `local` is passed first only so its planet choice is the fallback tiebreak.
 */
export function mergeState(local: PartialAppState | null, cloud: PartialAppState | null): AppState {
  const a = normalizeAppState(local);
  const b = normalizeAppState(cloud);
  return {
    mastery: mergeMastery(a.mastery, b.mastery),
    credits: mergeCredits(a.credits, b.credits),
    planet: mergePlanet(a.planet, b.planet),
    tour: { seen: a.tour.seen || b.tour.seen },
  };
}
