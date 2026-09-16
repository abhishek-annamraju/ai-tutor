"use client";

import { create } from "zustand";

export type CelebrationLevel = "concept" | "cluster" | "course";

type CelebrationState = {
  message: string | null;
  level: CelebrationLevel;
  /** Bumped on every trigger so repeat celebrations with the same message still restart the animation. */
  nonce: number;
  trigger: (message: string, level?: CelebrationLevel) => void;
  clear: () => void;
};

/** Ephemeral (non-persisted) store the mascot reads from — any completion moment can call trigger(). */
export const useCelebration = create<CelebrationState>((set) => ({
  message: null,
  level: "concept",
  nonce: 0,
  trigger: (message, level = "concept") => set((s) => ({ message, level, nonce: s.nonce + 1 })),
  clear: () => set({ message: null }),
}));
