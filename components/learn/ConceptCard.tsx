"use client";

import Link from "next/link";
import { MasteryRing } from "@/components/ui/ProgressBar";
import { Pill } from "@/components/ui/Card";
import { useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import type { ConceptMeta } from "@/lib/concepts";

export function ConceptCard({ concept, index }: { concept: ConceptMeta; index: number }) {
  const overall = useMasteryStore((s) => s.concepts[concept.slug]?.overall ?? 0);
  const mounted = useHasMounted();

  return (
    <Link
      href={`/learn/${concept.slug}`}
      className="group flex items-center gap-4 rounded-2xl border border-border bg-surface/60 p-4 transition-colors hover:border-accent/50 hover:bg-surface"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-2 font-mono text-xs text-muted">
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium group-hover:text-accent">{concept.title}</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {concept.isFlagship && <Pill tone="accent">Flagship</Pill>}
          <Pill>{concept.prereqs.length ? `needs ${concept.prereqs.length} prereq` : "no prereqs"}</Pill>
        </div>
      </div>
      <MasteryRing value={mounted ? overall : 0} size={44} />
    </Link>
  );
}
