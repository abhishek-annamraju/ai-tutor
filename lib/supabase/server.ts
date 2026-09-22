import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./config";

/**
 * A per-request server Supabase client wired to Next's cookie store, or `null` when Supabase isn't
 * configured. Create a fresh one for every server render / route handler — never share across requests.
 * `setAll` is wrapped in try/catch because Server Components can't write cookies; there the `proxy`
 * session refresh handles token rotation instead.
 */
export async function getSupabaseServerClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) return null;
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component — safe to ignore; proxy refreshes the session cookie.
        }
      },
    },
  });
}
