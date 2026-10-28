"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { WorldChoice } from "@/lib/analogy/worlds";

type AnalogyState = {
  /** The learner's chosen world; "off" (default) shows no analogy card. */
  world: WorldChoice;
  /** Whether the gentle "try Explain-it-my-way" prompt has been dismissed. */
  promptDismissed: boolean;
  setWorld: (w: WorldChoice) => void;
  dismissPrompt: () => void;
};

/**
 * Per-learner world choice, persisted to localStorage. Storage is wrapped (createJSONStorage with a
 * window guard) so it degrades gracefully to in-memory when storage is unavailable — the feature still
 * works, the choice just doesn't survive a reload.
 */
export const useAnalogyStore = create<AnalogyState>()(
  persist(
    (set) => ({
      world: "off",
      promptDismissed: false,
      setWorld: (world) => set({ world }),
      dismissPrompt: () => set({ promptDismissed: true }),
    }),
    {
      name: "learning-lab-analogy-world",
      storage: createJSONStorage(() => (typeof window !== "undefined" ? window.localStorage : undefined) as Storage),
    }
  )
);
