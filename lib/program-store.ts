"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ProgramId } from "@/lib/programs";
import { useHasMounted } from "@/lib/useHasMounted";

type ProgramState = {
  /** What the learner is here to learn; null until they've been asked. */
  program: ProgramId | null;
  /** The chooser is open because they asked to switch (not persisted). */
  switching: boolean;
  setProgram: (id: ProgramId) => void;
  openSwitcher: () => void;
  closeSwitcher: () => void;
};

export const useProgramStore = create<ProgramState>()(
  persist(
    (set) => ({
      program: null,
      switching: false,
      setProgram: (program) => set({ program, switching: false }),
      openSwitcher: () => set({ switching: true }),
      closeSwitcher: () => set({ switching: false }),
    }),
    {
      name: "learning-lab-program",
      // Safe under SSR/node (tests): no-op storage when window is absent.
      storage: createJSONStorage(() => (typeof window !== "undefined" ? window.localStorage : undefined) as Storage),
      partialize: (s) => ({ program: s.program }),
    }
  )
);

/** The program to show right now. AI & ML until hydration or the first choice, so SSR markup matches. */
export function useProgram(): ProgramId {
  const mounted = useHasMounted();
  const program = useProgramStore((s) => s.program);
  return (mounted && program) || "ai-ml";
}
