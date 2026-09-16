"use client";

import { useState, type ReactNode, type KeyboardEvent } from "react";
import { motion } from "framer-motion";

/**
 * A card that flips on click/tap/Enter to reveal a back face.
 * `front` and `back` should each fill the given min-height (they're stacked absolutely).
 */
export function FlipCard({
  front,
  back,
  minHeight = 220,
  className,
}: {
  front: ReactNode;
  back: ReactNode;
  minHeight?: number;
  className?: string;
}) {
  const [flipped, setFlipped] = useState(false);

  function toggle() {
    setFlipped((f) => !f);
  }
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      onClick={toggle}
      onKeyDown={onKeyDown}
      className={`relative cursor-pointer select-none ${className ?? ""}`}
      style={{ minHeight, perspective: 1200 }}
    >
      <motion.div
        className="relative h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
      >
        <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>
          {front}
        </div>
        <div
          className="absolute inset-0"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          {back}
        </div>
      </motion.div>
    </div>
  );
}
