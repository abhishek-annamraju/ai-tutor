"use client";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AnalogyWorld } from "@/lib/analogy/worlds";

const LS_KEY = "learning-lab-analogy-feedback";

export type AnalogyFeedback = {
  topicId: string;
  world: AnalogyWorld;
  comment: string;
  at: number;
};

/** Read all locally-stored analogy feedback (for debugging / export). Safe if storage is unavailable. */
export function readLocalFeedback(): AnalogyFeedback[] {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(LS_KEY) : null;
    return raw ? (JSON.parse(raw) as AnalogyFeedback[]) : [];
  } catch {
    return [];
  }
}

/**
 * Record "this analogy doesn't fit" feedback. Always logs to localStorage (wrapped in try/catch); and,
 * when Supabase is configured, also inserts into the `analogy_feedback` table (best-effort — a failure
 * there never blocks the local log). See docs/ANALOGY_MODE.md for the table SQL.
 */
export async function recordAnalogyFeedback(topicId: string, world: AnalogyWorld, comment: string): Promise<void> {
  const entry: AnalogyFeedback = { topicId, world, comment: comment.trim(), at: Date.now() };

  try {
    const existing = readLocalFeedback();
    existing.push(entry);
    window.localStorage.setItem(LS_KEY, JSON.stringify(existing));
  } catch {
    // storage unavailable — nothing else we can do locally
  }

  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    try {
      await supabase.from("analogy_feedback").insert({
        topic_id: entry.topicId,
        world: entry.world,
        comment: entry.comment,
      });
    } catch {
      // best-effort; the local log is the source of truth when there's no backend
    }
  }
}
