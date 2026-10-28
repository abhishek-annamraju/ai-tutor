"use client";

import { clsx } from "clsx";
import { useAnalogyStore } from "@/lib/analogy/store";
import { WORLD_IDS, WORLDS, type WorldChoice } from "@/lib/analogy/worlds";
import { useHasMounted } from "@/lib/useHasMounted";

/**
 * "Explain it my way" toggle: Off / Kitchen / Driving / Cricket. Obvious but compact. The choice is
 * stored per-learner (localStorage, guarded). Mount-gated so SSR always renders the default and only
 * reflects the stored choice after hydration (no mismatch).
 */
export function WorldPicker({ compact = false }: { compact?: boolean }) {
  const mounted = useHasMounted();
  const world = useAnalogyStore((s) => s.world);
  const setWorld = useAnalogyStore((s) => s.setWorld);
  const active: WorldChoice = mounted ? world : "off";

  const options: { id: WorldChoice; label: string; emoji: string }[] = [
    { id: "off", label: "Off", emoji: "" },
    ...WORLD_IDS.map((id) => ({ id, label: WORLDS[id].label, emoji: WORLDS[id].emoji })),
  ];

  return (
    <div className="inline-flex flex-col gap-1.5">
      {!compact && (
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted">
          <span aria-hidden="true">💡</span> Explain it my way
        </span>
      )}
      <div
        role="radiogroup"
        aria-label="Explain concepts through a familiar world"
        className="inline-flex flex-wrap items-center gap-1 rounded-full border border-border bg-surface-2 p-1"
      >
        {options.map((o) => {
          const on = active === o.id;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setWorld(o.id)}
              className={clsx(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                on ? "bg-accent text-[#062430]" : "text-muted hover:text-foreground hover:bg-surface"
              )}
            >
              {o.emoji && <span aria-hidden="true">{o.emoji} </span>}
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
