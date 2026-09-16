"use client";

import Link from "next/link";
import { MasteryRing } from "@/components/ui/ProgressBar";
import { Pill } from "@/components/ui/Card";
import { useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { ACCENT_CLASSES } from "@/lib/theme";
import { CLUSTERS, type ConceptMeta } from "@/lib/concepts";

export function ConceptCard({ concept, index }: { concept: ConceptMeta; index: number }) {
  const overall = useMasteryStore((s) => s.concepts[concept.slug]?.overall ?? 0);
  const mounted = useHasMounted();
  const clusterAccent = CLUSTERS.find((c) => c.id === concept.cluster)?.accent ?? "accent";
  const colors = ACCENT_CLASSES[clusterAccent];

  return (
    <Link
      href={`/learn/${concept.slug}`}
      className="card-shadow group flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-lg"
    >
      <span className={`grid size-8 shrink-0 place-items-center rounded-full font-mono text-xs font-semibold text-white ${colors.solid}`}>
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium leading-snug group-hover:text-accent">
          <span aria-hidden="true">{concept.emoji}</span> {concept.title}
        </p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {concept.isFlagship && <Pill tone="accent">Flagship</Pill>}
          <Pill>{concept.prereqs.length ? `needs ${concept.prereqs.length} prereq` : "no prereqs"}</Pill>
        </div>
      </div>
      <MasteryRing value={mounted ? overall : 0} size={44} />
    </Link>
  );
}
