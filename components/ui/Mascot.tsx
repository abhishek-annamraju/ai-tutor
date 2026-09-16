"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCelebration } from "@/lib/celebration";

const IDLE_QUIPS = [
  "Keep going — you've got this.",
  "Curious minds finish concepts.",
  "One step at a time.",
  "Small steps, real understanding.",
  "You're doing great — onward!",
];

/** A seated monk, drawn flat to match the site's icon style, glowing softly beneath. */
function MonkGlyph({ excited }: { excited: boolean }) {
  return (
    <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
      <ellipse cx="32" cy="54" rx="20" ry="6" fill="var(--accent)" opacity="0.12" />
      <path d="M12 52c0-14 9-22 20-22s20 8 20 22z" fill="var(--warning)" />
      <path d="M18 52c0-11 6-17 14-17s14 6 14 17z" fill="#f2a93b" />
      <circle cx="32" cy="24" r="11" fill="#f0c9a0" />
      <path d="M21 22a11 11 0 0 1 22 0c-4-2-8 1-11 1s-7-3-11-1z" fill="#e3b789" />
      {excited ? (
        <>
          <path d="M27 24l2 2 3-3" stroke="#3a2a1a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M35 23l2 2 3-3" stroke="#3a2a1a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M27 30q5 4 10 0" stroke="#3a2a1a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M26 25q2-1.5 4 0" stroke="#3a2a1a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M34 25q2-1.5 4 0" stroke="#3a2a1a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M28 30q4 2.5 8 0" stroke="#3a2a1a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </>
      )}
      <circle cx="32" cy="40" r="3.4" fill="#f2a93b" />
    </svg>
  );
}

export function Mascot() {
  const { message, level, nonce, clear } = useCelebration();
  const [idleMessage, setIdleMessage] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const shown = message ?? idleMessage;
  const excited = message !== null;

  useEffect(() => {
    if (!message) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    const duration = level === "course" ? 4200 : level === "cluster" ? 3600 : 2800;
    timeoutRef.current = setTimeout(clear, duration);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [message, nonce, level, clear]);

  function handleClick() {
    if (message) return;
    if (idleMessage) {
      setIdleMessage(null);
      return;
    }
    setIdleMessage(IDLE_QUIPS[Math.floor(Math.random() * IDLE_QUIPS.length)]);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setIdleMessage(null), 2600);
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-0">
      <div className="mascot-walk pointer-events-auto absolute bottom-6 left-12">
        <div className="relative flex flex-col items-center">
          <AnimatePresence>
            {shown && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className={`card-shadow mb-2 max-w-[13rem] rounded-2xl border px-3 py-2 text-center text-xs font-medium ${
                  level === "course"
                    ? "border-warning/30 bg-warning/10 text-foreground"
                    : "border-border bg-surface text-foreground"
                }`}
              >
                {shown}
              </motion.div>
            )}
          </AnimatePresence>
          <button
            type="button"
            onClick={handleClick}
            aria-label={message ? message : "Learning Lab mascot — tap for encouragement"}
            className={`grid place-items-center rounded-full ${excited ? "mascot-celebrate" : "mascot-bob"}`}
          >
            <MonkGlyph excited={excited} />
          </button>
        </div>
      </div>
    </div>
  );
}
