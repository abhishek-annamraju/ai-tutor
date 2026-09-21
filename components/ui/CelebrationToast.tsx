"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCelebration } from "@/lib/celebration";
import { Niv } from "@/components/ui/Niv";

/**
 * A brief, non-persistent toast for real milestones (concept mastered, mission complete,
 * checkpoint cleared) — appears only when triggered, says its piece, and disappears. No
 * always-on-screen character: continuous ambient motion with no cause doesn't communicate
 * anything, per the project's own motion principles.
 */
export function CelebrationToast() {
  const { message, level, nonce, clear } = useCelebration();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!message) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    const duration = level === "course" ? 4200 : level === "cluster" ? 3600 : 2800;
    timeoutRef.current = setTimeout(clear, duration);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [message, nonce, level, clear]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
      <AnimatePresence>
        {message && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            className={`card-shadow pointer-events-auto flex items-center gap-2 rounded-full border py-2 pl-2 pr-4 text-sm font-medium ${
              level === "course"
                ? "border-warning/30 bg-warning/10 text-foreground"
                : "border-success/30 bg-success/10 text-foreground"
            }`}
          >
            <Niv emotion={level === "course" ? "celebrate" : level === "cluster" ? "cheer" : "correct"} size={46} bob={false} />
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
