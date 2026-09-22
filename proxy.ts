import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Next.js 16 renamed the `middleware` file convention to `proxy` (same behaviour, new name — see
 * node_modules/next/dist/docs/.../proxy.md). This refreshes the Supabase auth session cookie on
 * navigation so server renders see a fresh session. It does NOT gate any route — guest mode is
 * always allowed. When Supabase isn't configured it's a pure pass-through.
 */
export async function proxy(request: NextRequest) {
  if (!isSupabaseConfigured) return NextResponse.next();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
      },
    },
  });

  // Touch the user so @supabase/ssr rotates the token and writes it back via setAll.
  await supabase.auth.getUser();

  return response;
}

export const config = {
  // Run on pages but skip Next internals, static assets, and the API (which manages its own auth).
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
