"use client";

import { PLANET_IDS, PLANETS } from "@/lib/planets";
import { usePlanetStore } from "@/lib/planet-store";
import { useHasMounted } from "@/lib/useHasMounted";

/** A compact segmented switch between worlds, in the nav. Retheming happens instantly via PlanetSync. */
export function PlanetToggle() {
  const mounted = useHasMounted();
  const planet = usePlanetStore((s) => s.planet);
  const setPlanet = usePlanetStore((s) => s.setPlanet);
  // Before hydration the store reads its default; render the default to avoid a mismatch flash.
  const active = mounted ? planet : "nivara";

  return (
    <div
      className="flex shrink-0 items-center gap-0.5 rounded-full border border-border bg-surface p-0.5"
      role="group"
      aria-label="Choose planet"
    >
      {PLANET_IDS.map((id) => {
        const p = PLANETS[id];
        const on = id === active;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setPlanet(id)}
            aria-pressed={on}
            title={`${p.name} — ${p.kind}`}
            className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition-colors ${
              on ? "bg-accent text-[#0a0f14]" : "text-muted hover:text-foreground"
            }`}
          >
            <span aria-hidden="true">{p.emoji}</span>
            <span className="hidden sm:inline">{p.name}</span>
          </button>
        );
      })}
    </div>
  );
}
