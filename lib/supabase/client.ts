"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./config";

// A single browser client, created lazily and reused across the app (never recreate per render).
let client: SupabaseClient | null = null;

/**
 * The browser Supabase client, or `null` when Supabase isn't configured (guest-only mode). Callers
 * must handle `null` — that's the signal that accounts/sync are unavailable and the app stays local.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) client = createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return client;
}
