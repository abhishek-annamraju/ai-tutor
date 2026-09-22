/**
 * Central place for the Supabase env vars. Both are `NEXT_PUBLIC_` so they're inlined at build time
 * and available in the browser and on the server. When either is missing the app runs in pure guest
 * mode — every Supabase helper checks `isSupabaseConfigured` first and no-ops when it's false, so the
 * build and runtime never crash without a Supabase project wired up.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** True only when both env vars are present — the single switch that turns auth/sync on. */
export const isSupabaseConfigured = SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;
