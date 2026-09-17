"use client";

import { motion } from "framer-motion";

const PARTICLES = ["🎉", "✨", "🎊", "⭐️", "🥳", "🎈"];

/**
 * A brief, contextual burst for a correct answer (Level 2 "learning interaction" feedback per the
 * gamification/motion guidelines — noticeable but short, not a Level 5 confetti cannon). Bump
 * `burstKey` to replay it; particles are keyed off it so each trigger fully remounts instead of
 * accumulating. Hidden under prefers-reduced-motion — the text feedback next to it already carries
 * the "you got it" signal, so nothing is lost.
 */
export function CorrectBurst({ burstKey }: { burstKey: number }) {
  if (!burstKey) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
      {PARTICLES.map((emoji, i) => {
        const angle = (i / PARTICLES.length) * Math.PI * 2;
        const dist = 46 + (i % 3) * 10;
        return (
          <motion.span
            key={`${burstKey}-${i}`}
            initial={{ opacity: 1, x: "-50%", y: "-50%", scale: 0.5, rotate: 0 }}
            animate={{
              opacity: 0,
              x: `calc(-50% + ${Math.cos(angle) * dist}px)`,
              y: `calc(-50% + ${Math.sin(angle) * dist - 20}px)`,
              scale: 1.15,
              rotate: (angle * 180) / Math.PI,
            }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="absolute left-1/2 top-1/2 text-xl motion-reduce:hidden"
          >
            {emoji}
          </motion.span>
        );
      })}
    </div>
  );
}
