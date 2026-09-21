"use client";

import { motion } from "framer-motion";
import { PLANET_IDS, PLANETS } from "@/lib/planets";
import { usePlanetStore } from "@/lib/planet-store";
import { useHasMounted } from "@/lib/useHasMounted";
import { PlanetBackdrop } from "@/components/ui/PlanetBackdrop";
import { Niv } from "@/components/ui/Niv";

/**
 * First-run landing choice: "Where do you want to land?" Gates the app until the learner picks a
 * world. The choice sets the theme and the fiction; it can be switched anytime from the nav.
 */
export function PlanetGate() {
  const mounted = useHasMounted();
  const chosen = usePlanetStore((s) => s.chosen);
  const choose = usePlanetStore((s) => s.choose);

  // Only gate after hydration (the persisted choice isn't known during SSR).
  if (!mounted || chosen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#04070c]/92 px-4 py-10 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Choose your planet"
    >
      <div className="w-full max-w-4xl">
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 15 }}
          >
            <Niv emotion="welcome" size={132} decorative={false} />
          </motion.div>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.28em] text-accent">Mission start</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Where do you want to land?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            Hi, I&apos;m <span className="font-semibold text-foreground">Niv</span> — your guide. Every path teaches the
            same 12 AI &amp; ML concepts, so just pick the world you&apos;ll wake and rebuild. You can switch anytime
            from the top bar.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {PLANET_IDS.map((id, i) => {
            const p = PLANETS[id];
            return (
              <motion.button
                key={id}
                type="button"
                onClick={() => choose(id)}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + i * 0.08 }}
                whileHover={{ y: -4 }}
                className="group relative overflow-hidden rounded-2xl border border-white/10 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <div className="relative h-40 w-full sm:h-48">
                  <PlanetBackdrop image={p.hero.image} gradient={p.gradient} alt="" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span
                      className="grid size-9 place-items-center rounded-full text-lg"
                      style={{ background: "rgba(4,7,12,0.55)", boxShadow: `0 0 18px -4px ${p.accent}` }}
                      aria-hidden="true"
                    >
                      {p.emoji}
                    </span>
                  </div>
                </div>
                <div className="bg-surface p-5">
                  <h3 className="text-xl font-semibold text-foreground">{p.name}</h3>
                  <p className="mt-0.5 text-sm text-muted">{p.kind}</p>
                  <p className="mt-3 text-sm text-foreground/90">{p.tagline}</p>
                  <span
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium text-[#0a0f14] transition-transform group-hover:translate-x-0.5"
                    style={{ background: p.accent }}
                  >
                    Land on {p.name} →
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
