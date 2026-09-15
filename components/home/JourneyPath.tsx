"use client";

import Link from "next/link";
import { CONCEPT_ORDER, CLUSTERS, getConcept, type ConceptSlug } from "@/lib/concepts";
import { ACCENT_CLASSES } from "@/lib/theme";
import { useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";

export function JourneyPath({ nextUpSlug }: { nextUpSlug: ConceptSlug }) {
  const mounted = useHasMounted();
  const concepts = useMasteryStore((s) => s.concepts);

  return (
    <div>
      <div className="flex items-center overflow-x-auto pb-3 pt-1">
        {CONCEPT_ORDER.map((slug, i) => {
          const concept = getConcept(slug)!;
          const cluster = CLUSTERS.find((c) => c.id === concept.cluster)!;
          const colors = ACCENT_CLASSES[cluster.accent];
          const overall = mounted ? concepts[slug]?.overall ?? 0 : 0;
          const isDone = overall >= 60;
          const isCurrent = slug === nextUpSlug;
          const active = isDone || isCurrent;

          return (
            <div key={slug} className="flex shrink-0 items-center">
              <Link href={`/learn/${slug}`} className="group flex flex-col items-center gap-2">
                <div className="relative">
                  {isCurrent && (
                    <span className={`absolute inset-0 rounded-full opacity-50 ${colors.solid} animate-ping`} />
                  )}
                  <span
                    className={`relative grid size-11 place-items-center rounded-full text-sm font-bold transition-transform group-hover:scale-110 ${
                      active ? `${colors.solid} text-white` : "border-2 border-border bg-surface-2 text-muted"
                    } ${isCurrent ? "ring-4 ring-white" : ""}`}
                    style={isCurrent ? { boxShadow: "0 0 0 2px var(--background)" } : undefined}
                  >
                    {isDone ? "✓" : i + 1}
                  </span>
                </div>
                <span
                  className={`w-16 text-center text-[11px] leading-tight ${
                    isCurrent ? "font-semibold text-foreground" : "text-muted"
                  }`}
                >
                  {concept.shortLabel}
                </span>
              </Link>
              {i < CONCEPT_ORDER.length - 1 && (
                <div className={`mx-1 h-1 w-6 shrink-0 rounded-full sm:w-9 ${isDone ? colors.solid : "bg-surface-2"}`} />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted">
        {CLUSTERS.map((c) => (
          <span key={c.id} className="flex items-center gap-1.5">
            <span className={`size-2 rounded-full ${ACCENT_CLASSES[c.accent].solid}`} />
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}
