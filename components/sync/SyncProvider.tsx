"use client";

import { useEffect } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useUser } from "@/lib/auth/useUser";
import { useMasteryStore } from "@/lib/mastery";
import { useCreditsStore } from "@/lib/credits";
import { usePlanetStore } from "@/lib/planet-store";
import { useTour } from "@/lib/tour";
import { mergeState, type AppState, type PartialAppState } from "@/lib/sync/merge";

const TABLE = "user_state";
const DEBOUNCE_MS = 1200;

/** Snapshot the four persisted stores into a single AppState blob. */
function readLocal(): AppState {
  const m = useMasteryStore.getState();
  const c = useCreditsStore.getState();
  const p = usePlanetStore.getState();
  const t = useTour.getState();
  return {
    mastery: { concepts: m.concepts, completions: m.completions, lastConceptSlug: m.lastConceptSlug },
    credits: { transactions: c.transactions, awarded: c.awarded, dailyByDate: c.dailyByDate },
    planet: { planet: p.planet, chosen: p.chosen },
    tour: { seen: t.seen },
  };
}

/** Write a merged AppState back into the four stores (which re-persist locally + re-render the UI). */
function writeLocal(s: AppState) {
  useMasteryStore.setState({
    concepts: s.mastery.concepts,
    completions: s.mastery.completions,
    lastConceptSlug: s.mastery.lastConceptSlug,
  });
  useCreditsStore.setState({
    transactions: s.credits.transactions,
    awarded: s.credits.awarded,
    dailyByDate: s.credits.dailyByDate,
  });
  usePlanetStore.setState({ planet: s.planet.planet, chosen: s.planet.chosen });
  useTour.setState({ seen: s.tour.seen });
}

/**
 * Cloud sync for signed-in learners. On login it pulls the account's saved state, merges it with this
 * device's local progress (pure `mergeState`, union rules), writes the result back into the local
 * stores AND up to Supabase, then keeps the account in sync with a debounced upsert whenever any store
 * changes. Guests (and builds without Supabase) do nothing here — local persistence carries on as before.
 * Renders nothing.
 */
export function SyncProvider() {
  const { user } = useUser();
  const userId = user?.id ?? null;

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !userId) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribers: (() => void)[] = [];

    const upsert = async (state: AppState) => {
      await supabase
        .from(TABLE)
        .upsert({ user_id: userId, data: state, updated_at: new Date().toISOString() });
    };

    (async () => {
      // 1. Pull the account's saved blob (may be absent for a brand-new account).
      const { data } = await supabase.from(TABLE).select("data").eq("user_id", userId).maybeSingle();
      if (cancelled) return;

      // 2. Merge local ⊕ cloud and adopt the result locally.
      const cloud = (data?.data ?? null) as PartialAppState | null;
      const merged = mergeState(readLocal(), cloud);
      writeLocal(merged);

      // 3. Push the merged result up (covers first login / new-device merge).
      await upsert(merged);
      if (cancelled) return;

      // 4. Keep syncing: debounce-upsert on any local store change while logged in.
      const schedule = () => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          void upsert(readLocal());
        }, DEBOUNCE_MS);
      };
      unsubscribers.push(
        useMasteryStore.subscribe(schedule),
        useCreditsStore.subscribe(schedule),
        usePlanetStore.subscribe(schedule),
        useTour.subscribe(schedule)
      );
    })();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      for (const u of unsubscribers) u();
    };
  }, [userId]);

  return null;
}
