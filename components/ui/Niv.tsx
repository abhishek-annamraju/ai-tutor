"use client";

import { motion, useReducedMotion } from "framer-motion";
import { nivLine } from "@/lib/nivLines";
import { usePlanetStore } from "@/lib/planet-store";
import { useHasMounted } from "@/lib/useHasMounted";

/**
 * Niv — the learning companion. A sprite avatar that shows the right expression for the moment
 * (curiosity at a hook, a thumbs-up on a correct answer, encouragement on a miss, celebration at a
 * milestone). Frames live in /public/niv/<emotion>.webp. Every expression change is highlighted with a
 * pop + a glow flash so the swap is noticeable; a gentle idle bob and the pop are both disabled/softened
 * under prefers-reduced-motion (scoped to this element, never a global rule).
 */
export type NivEmotion =
  | "greeting" | "celebrate" | "thinking" | "curious" | "idea"
  | "explore" | "correct" | "cheer" | "reading" | "surprised"
  | "sad" | "happy" | "teaching" | "investigate" | "onward"
  | "sleeping" | "welcome" | "determined" | "encourage" | "love";

/** Short, friendly alt text per expression (used only when the avatar is meaningful, not decorative). */
const ALT: Record<NivEmotion, string> = {
  greeting: "Niv waving hello", celebrate: "Niv celebrating", thinking: "Niv thinking",
  curious: "Niv looking curious", idea: "Niv with an idea", explore: "Niv exploring",
  correct: "Niv giving a thumbs up", cheer: "Niv cheering", reading: "Niv reading",
  surprised: "Niv surprised", sad: "Niv looking down", happy: "Niv smiling",
  teaching: "Niv explaining", investigate: "Niv investigating", onward: "Niv heading onward",
  sleeping: "Niv resting", welcome: "Niv welcoming you", determined: "Niv looking determined",
  encourage: "Niv cheering you on", love: "Niv holding a heart",
};

export function Niv({
  emotion,
  size = 72,
  className = "",
  decorative = true,
  bob = true,
}: {
  emotion: NivEmotion;
  size?: number;
  className?: string;
  /** decorative avatars are hidden from screen readers; set false for a meaningful avatar. */
  decorative?: boolean;
  bob?: boolean;
}) {
  const reduce = useReducedMotion();
  // Niv is planet-themed: the warm Aeris frames live under /niv/aeris/, the icy Nivara set at /niv/.
  // Mount-gated so SSR always renders the default set and only swaps after hydration.
  const mounted = useHasMounted();
  const planet = usePlanetStore((s) => s.planet);
  const src = `/niv/${mounted && planet === "aeris" ? "aeris/" : ""}${emotion}.webp`;

  // The image is keyed on `emotion` so each change remounts and plays the entrance — that's the
  // highlight. A glow ring flashes behind it on the same key.
  const media = (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <motion.span
        key={`glow-${emotion}`}
        aria-hidden="true"
        className="absolute rounded-full"
        style={{ width: size * 0.82, height: size * 0.82, background: "radial-gradient(circle, rgba(122,220,242,0.55), rgba(122,220,242,0) 70%)" }}
        initial={{ opacity: 0.85, scale: 0.6 }}
        animate={{ opacity: 0, scale: 1.5 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      />
      <motion.img
        key={`img-${src}`}
        src={src}
        width={size}
        height={size}
        alt={decorative ? "" : ALT[emotion]}
        aria-hidden={decorative || undefined}
        draggable={false}
        style={{ width: size, height: size, objectFit: "contain" }}
        className="relative select-none drop-shadow-[0_8px_18px_rgba(8,24,38,0.5)]"
        initial={reduce ? { opacity: 0 } : { scale: 0.72, opacity: 0, rotate: -4 }}
        animate={reduce ? { opacity: 1 } : { scale: [1.15, 1], opacity: 1, rotate: 0 }}
        transition={{ duration: reduce ? 0.2 : 0.42, ease: "easeOut" }}
      />
    </span>
  );

  if (reduce || !bob) return <span className={`inline-block ${className}`}>{media}</span>;
  return (
    <motion.span
      className={`inline-block ${className}`}
      animate={{ y: [0, -5, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
    >
      {media}
    </motion.span>
  );
}

/** A speech cloud that pops in whenever its text changes. */
function SpeechCloud({ text, tail = "left" }: { text: string; tail?: "left" | "none" }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      key={text}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="relative max-w-xs rounded-2xl border border-accent/25 bg-surface-2 px-4 py-2.5 text-sm leading-snug text-foreground shadow-[0_6px_20px_-8px_rgba(8,24,38,0.6)]"
    >
      {tail === "left" && (
        <span
          aria-hidden="true"
          className="absolute left-[-7px] top-1/2 -translate-y-1/2 h-3 w-3 rotate-45 border-b border-l border-accent/25 bg-surface-2"
        />
      )}
      {text}
    </motion.div>
  );
}

/** The primary "talking Niv": a big reacting avatar next to a speech cloud, both highlight on change. */
export function NivCoach({
  emotion,
  text,
  size = 88,
  className = "",
}: {
  emotion: NivEmotion;
  text?: string;
  size?: number;
  className?: string;
}) {
  const line = text ?? nivLine(emotion);
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <Niv emotion={emotion} size={size} decorative={false} className="shrink-0" />
      <SpeechCloud text={line} />
    </div>
  );
}

/** Avatar + a single line of speech (compact), kept for simple greetings. */
export function NivBubble({
  emotion,
  children,
  size = 72,
  className = "",
}: {
  emotion: NivEmotion;
  children: React.ReactNode;
  size?: number;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <Niv emotion={emotion} size={size} />
      <p className="rounded-2xl rounded-bl-sm border border-accent/25 bg-surface-2 px-4 py-2.5 text-sm text-foreground">
        {children}
      </p>
    </div>
  );
}
