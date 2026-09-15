import Link from "next/link";
import { CLUSTERS, CONCEPT_ORDER, getClusterConcepts } from "@/lib/concepts";
import { ACCENT_CLASSES } from "@/lib/theme";
import { ConceptCard } from "@/components/learn/ConceptCard";

export const metadata = { title: "Learn — Learning Lab" };

export default function LearnIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-sm text-muted">The curriculum</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">
        12 concepts, taught the way they actually connect.
      </h1>
      <p className="mt-3 max-w-2xl text-muted">
        Each one runs the same loop: why it matters, the intuition, an interactive visualization you control, a
        tutor you can question, and real-world application. Work through them in order — later concepts lean on
        earlier ones.
      </p>

      <div className="mt-10 space-y-10">
        {CLUSTERS.map((cluster) => {
          const concepts = getClusterConcepts(cluster.id);
          const colors = ACCENT_CLASSES[cluster.accent];
          return (
            <section key={cluster.id}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-3 text-lg font-semibold">
                  <span className={`grid size-8 place-items-center rounded-lg text-sm text-white ${colors.solid}`}>
                    {cluster.icon}
                  </span>
                  {cluster.label}
                </h2>
                <Link
                  href={`/checkpoint/${cluster.id}`}
                  className={`rounded-full px-3 py-1.5 text-sm font-medium ${colors.soft} ${colors.text} hover:opacity-80`}
                >
                  Checkpoint →
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {concepts.map((c) => (
                  <ConceptCard key={c.slug} concept={c} index={CONCEPT_ORDER.indexOf(c.slug)} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
