"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useUser } from "@/lib/auth/useUser";
import { useHasMounted } from "@/lib/useHasMounted";

/**
 * Nav auth affordance: a "Sign in" link for guests, or an avatar + email menu (with Sign out) when
 * logged in. Renders nothing when Supabase isn't configured (guest-only build) or before hydration,
 * so the server-rendered nav never mismatches.
 */
export function AuthMenu() {
  const mounted = useHasMounted();
  const { user, loading, configured } = useUser();
  const [open, setOpen] = useState(false);
  const router = useRouter();

  if (!mounted || !configured || loading) return null;

  if (!user) {
    return (
      <Link
        href="/login"
        className="shrink-0 rounded-full border border-accent/40 px-3 py-1.5 text-sm font-medium text-accent transition-colors hover:bg-accent/10"
      >
        Sign in
      </Link>
    );
  }

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient();
    await supabase?.auth.signOut();
    setOpen(false);
    router.refresh();
  };

  const email = user.email ?? "Account";
  const initial = email.charAt(0).toUpperCase();

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-sm font-bold text-[#062430] transition-transform hover:scale-105"
      >
        {initial}
      </button>
      <AnimatePresence>
        {open && (
          <>
            {/* click-away */}
            <button
              type="button"
              aria-hidden="true"
              tabIndex={-1}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 cursor-default"
            />
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              role="menu"
              className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-border bg-surface p-2 shadow-[0_16px_40px_-12px_rgba(3,8,14,0.8)]"
            >
              <div className="border-b border-border px-3 py-2">
                <p className="text-[11px] text-muted">Signed in as</p>
                <p className="truncate text-sm font-medium text-foreground" title={email}>
                  {email}
                </p>
              </div>
              <p className="px-3 py-2 text-[11px] leading-snug text-muted">
                Your progress syncs to this account across devices.
              </p>
              <button
                type="button"
                role="menuitem"
                onClick={signOut}
                className="w-full rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface-2"
              >
                Sign out
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
