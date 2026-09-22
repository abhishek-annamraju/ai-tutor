"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export type AuthStatus = {
  /** The signed-in user, or null for a guest (or when Supabase isn't configured). */
  user: User | null;
  /** True until the first auth state resolves — lets the UI avoid flashing "Sign in" then an avatar. */
  loading: boolean;
  /** False when Supabase env is absent: the app is guest-only and no auth UI should be offered. */
  configured: boolean;
};

/**
 * Subscribes to Supabase auth state. Returns `{ user, loading, configured }`. When Supabase isn't
 * configured it resolves immediately to a guest with `configured: false`, so callers render guest UI
 * and skip the sign-in affordances entirely.
 */
export function useUser(): AuthStatus {
  const supabase = getSupabaseBrowserClient();
  const [user, setUser] = useState<User | null>(null);
  // Guests / unconfigured builds start resolved; only a real Supabase client needs an async lookup.
  const [loading, setLoading] = useState(!!supabase);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getUser().then(({ data }) => {
      if (alive) {
        setUser(data.user ?? null);
        setLoading(false);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  return { user, loading, configured: !!supabase };
}
