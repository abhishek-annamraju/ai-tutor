"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PLANETS, type PlanetDef, type PlanetId } from "@/lib/planets";

type PlanetState = {
  /** The chosen world; defaults to Nivara until the learner picks. */
  planet: PlanetId;
  /** Whether the learner has made the initial landing choice (gates the onboarding screen). */
  chosen: boolean;
  choose: (id: PlanetId) => void;
  setPlanet: (id: PlanetId) => void;
  toggle: () => void;
};

/** Persisted so the world (and its choice) survives reloads. Key read by the no-flash script in layout. */
export const usePlanetStore = create<PlanetState>()(
  persist(
    (set, get) => ({
      planet: "nivara",
      chosen: false,
      choose: (id) => set({ planet: id, chosen: true }),
      setPlanet: (id) => set({ planet: id }),
      toggle: () => set({ planet: get().planet === "nivara" ? "aeris" : "nivara" }),
    }),
    { name: "nivara-planet" }
  )
);

/** The active planet's full definition — convenient for components that just need the fiction/assets. */
export function useActivePlanet(): PlanetDef {
  const planet = usePlanetStore((s) => s.planet);
  return PLANETS[planet];
}
