"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCreditFeedback } from "@/lib/credits";

/**
 * Ephemeral "credits earned" feedback, shown top-center so it never collides with the bottom-center
 * celebration toast. Renders directly from the credit-feedback store and auto-clears via a timer.
 * SSR-safe (renders nothing until a client-side award fires) and respects reduced motion.
 */
export function CreditToast() {
  const latest = useCreditFeedback((s) => s.latest);
  const clear = useCreditFeedback((s) => s.clear);

  // Auto-dismiss the current feedback. `clear` is a store setter, not React setState.
  useEffect(() => {
    if (!latest) return;
    const t = setTimeout(clear, 2600);
    return () => clearTimeout(t);
  }, [latest, clear]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-[55] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {latest && (
          <motion.div
            key={latest.nonce}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            className="pointer-events-auto flex items-center gap-2 rounded-full border border-accent/50 bg-surface px-4 py-2 shadow-lg"
          >
            <span aria-hidden="true" className="text-accent">◈</span>
            <span className="text-sm font-semibold text-foreground">
              +{latest.amount} Discovery Credit{latest.amount === 1 ? "" : "s"}
            </span>
            <span className="text-xs text-muted">· {latest.label}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
