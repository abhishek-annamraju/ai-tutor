"use client";

import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";

/**
 * A card that flips on click/tap/Enter to reveal a back face.
 *
 * Front and back occupy the same CSS grid cell (rather than being absolutely
 * positioned) so the container's height is the natural height of whichever
 * face is taller — a plain `min-height` on a container whose only children
 * are absolutely positioned never resolves against real content, since
 * percentage/`inset` heights can't be computed from an auto-height parent.
 */
export function FlipCard({
  front,
  back,
  frontLabel = "Tap to reveal the answer",
  backLabel = "Tap to go back",
  className,
}: {
  front: ReactNode;
  back: ReactNode;
  frontLabel?: string;
  backLabel?: string;
  className?: string;
}) {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      type="button"
      aria-pressed={flipped}
      aria-label={flipped ? backLabel : frontLabel}
      onClick={() => setFlipped((f) => !f)}
      className={`block w-full text-left ${className ?? ""}`}
      style={{ perspective: 1200 }}
    >
      <motion.div
        className="grid"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.28, ease: "easeInOut" }}
      >
        <div className="[grid-area:1/1]" style={{ backfaceVisibility: "hidden" }}>
          {front}
        </div>
        <div
          className="[grid-area:1/1]"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          {back}
        </div>
      </motion.div>
    </button>
  );
}
