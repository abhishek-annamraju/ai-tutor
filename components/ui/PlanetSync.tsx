"use client";

import { useEffect } from "react";
import { usePlanetStore } from "@/lib/planet-store";

/**
 * Keeps <html data-planet="…"> in sync with the store after hydration, so the CSS palette
 * follows the chosen world. First paint is handled by the inline script in the layout head.
 */
export function PlanetSync() {
  const planet = usePlanetStore((s) => s.planet);
  useEffect(() => {
    document.documentElement.dataset.planet = planet;
  }, [planet]);
  return null;
}
