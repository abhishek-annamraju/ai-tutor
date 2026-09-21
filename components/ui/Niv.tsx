"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Niv — the learning companion. A small sprite avatar that shows the right expression for the moment
 * (curiosity at a hook, a thumbs-up on a correct answer, encouragement on a miss, celebration at a
 * milestone). Frames live in /public/niv/<emotion>.webp. A gentle idle bob is disabled under
 * prefers-reduced-motion (scoped to this element, never a global rule).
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
  size = 56,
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
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/niv/${emotion}.webp`}
      width={size}
      height={size}
      alt={decorative ? "" : ALT[emotion]}
      aria-hidden={decorative || undefined}
      draggable={false}
      style={{ width: size, height: size, objectFit: "contain" }}
      className="select-none drop-shadow-[0_6px_14px_rgba(8,24,38,0.45)]"
    />
  );
  if (reduce || !bob) return <span className={`inline-block ${className}`}>{img}</span>;
  return (
    <motion.span
      className={`inline-block ${className}`}
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
    >
      {img}
    </motion.span>
  );
}

/** Avatar + a single line of speech, for beat intros and greetings. */
export function NivBubble({
  emotion,
  children,
  size = 64,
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
      <p className="rounded-2xl rounded-bl-sm border border-border bg-surface-2 px-3.5 py-2 text-sm text-foreground">
        {children}
      </p>
    </div>
  );
}
