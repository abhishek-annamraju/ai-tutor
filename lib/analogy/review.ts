"use client";

import { allAnalogies, type AnalogyEntry } from "@/lib/analogy/analogies";

/**
 * The review page lets you read every AI-generated card, edit it, and mark it reviewed. Because the
 * content ships as a static JSON file (data/analogies.json) that a web page can't write back to, edits
 * and reviewed flags are kept as a localStorage *overlay* here, and the page offers an "Export JSON"
 * download to commit the updated file back to the repo. Safe if storage is unavailable.
 */
const LS_KEY = "learning-lab-analogy-review";

export type ReviewOverride = Partial<Pick<AnalogyEntry, "analogy" | "definition" | "breaks" | "quiz" | "reviewed">>;

export function entryKey(topicId: string, world: string): string {
  return `${topicId}:${world}`;
}

export function readOverrides(): Record<string, ReviewOverride> {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(LS_KEY) : null;
    return raw ? (JSON.parse(raw) as Record<string, ReviewOverride>) : {};
  } catch {
    return {};
  }
}

export function writeOverrides(all: Record<string, ReviewOverride>): void {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(all));
  } catch {
    // storage unavailable — overlay just won't persist across reloads
  }
}

/** Merge the static base entry with any local override. */
export function resolve(base: AnalogyEntry, overrides: Record<string, ReviewOverride>): AnalogyEntry {
  const o = overrides[entryKey(base.topicId, base.world)];
  return o ? { ...base, ...o } : base;
}

/** The full dataset with overrides applied, ready to download and commit back to data/analogies.json. */
export function exportMergedJson(): string {
  const overrides = readOverrides();
  const merged = allAnalogies().map((e) => resolve(e, overrides));
  return JSON.stringify(merged, null, 2);
}
