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
      className="flex shrink-0 items-center rounded-full border border-accent/40 bg-surface p-1 shadow-[0_0_0_1px_var(--accent-soft)]"
      role="group"
      aria-label="Choose planet"
    >
      <div className="flex items-center gap-0.5">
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
              className={`flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm font-semibold sm:px-3 transition-colors ${
                on
                  ? "bg-accent text-[#0a0f14] shadow-[0_0_14px_-2px_var(--accent)]"
                  : "text-muted hover:bg-surface-2 hover:text-foreground"
              }`}
            >
              <span aria-hidden="true">{p.emoji}</span>
              <span className="sr-only sm:not-sr-only">{p.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
