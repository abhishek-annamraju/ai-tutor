"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type MasteryDimensions = {
  understanding: number;
  visualIntuition: number;
  application: number;
  checkpoint: number;
  interview: number;
};

export type ConceptMastery = MasteryDimensions & {
  overall: number;
  lastVisited?: number;
};

/** A concept counts as "mastered" once overall crosses this — shared by Home's next-up picker, the journey path, and the stats below. */
export const MASTERY_THRESHOLD = 60;

const EMPTY: MasteryDimensions = {
  understanding: 0,
  visualIntuition: 0,
  application: 0,
  checkpoint: 0,
  interview: 0,
};

const WEIGHTS: Record<keyof MasteryDimensions, number> = {
  understanding: 0.25,
  visualIntuition: 0.2,
  application: 0.2,
  checkpoint: 0.2,
  interview: 0.15,
};

/**
 * The learner-facing mastery breakdown, as three plain 0–100 buckets instead of one blended score:
 * - learn: the on-page lesson (understand + visualize + apply). Reads 100 once the concept is marked
 *   understood; otherwise the average of the three hands-on dimensions.
 * - challenge: the cluster assessment score (stored in the `checkpoint` dimension).
 * - interview: the interview-round score.
 */
export function masteryBuckets(m?: ConceptMastery): { learn: number; challenge: number; interview: number } {
  if (!m) return { learn: 0, challenge: 0, interview: 0 };
  const learn =
    m.understanding >= 70 ? 100 : Math.round((m.understanding + m.visualIntuition + m.application) / 3);
  return { learn, challenge: m.checkpoint, interview: m.interview };
}

/** The weighted 0–100 overall from the five dimensions. Exported so cloud-merge can recompute it. */
export function computeOverall(d: MasteryDimensions): number {
  return Math.round(
    (Object.keys(WEIGHTS) as (keyof MasteryDimensions)[]).reduce(
      (sum, key) => sum + d[key] * WEIGHTS[key],
      0
    )
  );
}

type MasteryState = {
  concepts: Record<string, ConceptMastery>;
  lastConceptSlug?: string;
  /** slug -> epoch ms the FIRST time a concept crossed MASTERY_THRESHOLD. Write-once, never overwritten or backfilled — a real log, not a fabricated one, so it only starts counting from today. */
  completions: Partial<Record<string, number>>;
  /** Raises a dimension toward a new floor — mastery only ever ratchets up from interaction, checkpoint/interview scores overwrite. */
  bump: (slug: string, patch: Partial<MasteryDimensions>) => void;
  visit: (slug: string) => void;
  getMastery: (slug: string) => ConceptMastery;
};

export const useMasteryStore = create<MasteryState>()(
  persist(
    (set, get) => ({
      concepts: {},
      completions: {},
      bump: (slug, patch) =>
        set((state) => {
          const current: ConceptMastery = state.concepts[slug] ?? { ...EMPTY, overall: 0 };
          const merged: MasteryDimensions = {
            understanding: Math.max(current.understanding, patch.understanding ?? 0),
            visualIntuition: Math.max(current.visualIntuition, patch.visualIntuition ?? 0),
            application: Math.max(current.application, patch.application ?? 0),
            checkpoint: patch.checkpoint ?? current.checkpoint,
            interview: patch.interview ?? current.interview,
          };
          const overall = computeOverall(merged);
          const justMastered = overall >= MASTERY_THRESHOLD && state.completions[slug] === undefined;
          return {
            concepts: {
              ...state.concepts,
              [slug]: { ...merged, overall, lastVisited: current.lastVisited },
            },
            completions: justMastered ? { ...state.completions, [slug]: Date.now() } : state.completions,
          };
        }),
      visit: (slug) =>
        set((state) => {
          const current: ConceptMastery = state.concepts[slug] ?? { ...EMPTY, overall: 0 };
          return {
            lastConceptSlug: slug,
            concepts: { ...state.concepts, [slug]: { ...current, lastVisited: Date.now() } },
          };
        }),
      getMastery: (slug) => get().concepts[slug] ?? { ...EMPTY, overall: 0 },
    }),
    {
      name: "learning-lab-mastery",
      // Safe under SSR/node (tests): no-op storage when window is absent.
      storage: createJSONStorage(() => (typeof window !== "undefined" ? window.localStorage : undefined) as Storage),
    }
  )
);
