"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MasteryRing } from "@/components/ui/ProgressBar";
import { ChatPanel } from "@/components/ui/ChatPanel";
import { VisualizationFor } from "@/components/visualizations";
import { useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { ACCENT_CLASSES } from "@/lib/theme";
import { CLUSTERS, CONCEPT_ORDER, getClusterConcepts, getConcept, type ConceptMeta } from "@/lib/concepts";
import type { CurriculumRow } from "@/lib/curriculum";

const LEVEL_LABEL: Record<string, string> = {
  toy: "Toy example",
  ml: "In ML",
  "real-world": "Real-world",
  job: "On the job",
};

const SECTIONS = [
  { id: "why", label: "Why it matters" },
  { id: "understand", label: "Understand it" },
  { id: "see", label: "See & try it" },
  { id: "ask", label: "Ask the tutor" },
  { id: "use", label: "Use it" },
];

export function TopicView({ concept, csvRow }: { concept: ConceptMeta; csvRow?: CurriculumRow }) {
  const visit = useMasteryStore((s) => s.visit);
  const bump = useMasteryStore((s) => s.bump);
  const overall = useMasteryStore((s) => s.concepts[concept.slug]?.overall ?? 0);
  const mounted = useHasMounted();

  useEffect(() => {
    visit(concept.slug);
  }, [concept.slug, visit]);

  const clusterConcepts = getClusterConcepts(concept.cluster);
  const clusterMeta = CLUSTERS.find((c) => c.id === concept.cluster)!;
  const clusterLabel = clusterMeta.label;
  const colors = ACCENT_CLASSES[clusterMeta.accent];
  const isLastInCluster = clusterConcepts.at(-1)?.slug === concept.slug;
  const positionInCluster = clusterConcepts.findIndex((c) => c.slug === concept.slug) + 1;

  const orderIdx = CONCEPT_ORDER.indexOf(concept.slug);
  const prev = orderIdx > 0 ? getConcept(CONCEPT_ORDER[orderIdx - 1]) : undefined;
  const next = orderIdx < CONCEPT_ORDER.length - 1 ? getConcept(CONCEPT_ORDER[orderIdx + 1]) : undefined;

  const [leadLayer, ...restLayers] = concept.learnLayers;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Link href="/learn" className="hover:text-foreground">
          Learn
        </Link>
        <span>/</span>
        <span>{clusterLabel}</span>
      </div>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{concept.title}</h1>
        <MasteryRing value={mounted ? overall : 0} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_260px]">
        <div className="min-w-0 space-y-10">
          {/* Context */}
          <motion.section
            id="why"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="scroll-mt-24"
          >
            <Card accent={clusterMeta.accent}>
              <p className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>Why this matters</p>
              <p className="mt-2 text-lg leading-relaxed text-balance">{concept.context.hook}</p>
              <p className={`mt-3 text-sm font-medium ${colors.text}`}>{concept.context.question}</p>
            </Card>
          </motion.section>

          {/* Learn */}
          <section id="understand" className="scroll-mt-24">
            <h2 className="mb-4 text-lg font-semibold">Understand it</h2>
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card className={`border-l-4 ${colors.borderSolid}`}>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">{leadLayer.label}</p>
                <p className="mt-2 text-lg leading-relaxed text-balance">{leadLayer.body}</p>
              </Card>
            </motion.div>
            <motion.div
              className="mt-3 grid gap-3 sm:grid-cols-2"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
            >
              {restLayers.map((layer, i) => (
                <motion.div
                  key={layer.label}
                  variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                >
                  <Card className="flex h-full flex-col gap-1.5 transition-shadow hover:shadow-lg">
                    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      <span className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white ${colors.solid}`}>
                        {i + 2}
                      </span>
                      {layer.label}
                    </span>
                    <p className="text-sm leading-relaxed text-muted">{layer.body}</p>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </section>

          {/* Visualize + Interact */}
          <section id="see" className="scroll-mt-24">
            <h2 className="mb-1 text-lg font-semibold">See it, then try it</h2>
            <p className="mb-4 text-sm text-muted">{concept.visualizeIntro}</p>

            <div className="mb-4 rounded-xl border border-dashed border-accent-2/40 bg-accent-2-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-accent-2">Think first</p>
              <p className="mt-1 text-sm">{concept.interactPrompt}</p>
            </div>

            <Card>
              <VisualizationFor slug={concept.slug} />
            </Card>
          </section>

          {/* Ask */}
          <section id="ask" className="scroll-mt-24">
            <h2 className="mb-4 text-lg font-semibold">Still confused? Ask the tutor</h2>
            <Card>
              <ChatPanel conceptSlug={concept.slug} suggestedQuestion={concept.interactPrompt} />
            </Card>
          </section>

          {/* Apply */}
          <section id="use" className="scroll-mt-24">
            <h2 className="mb-4 text-lg font-semibold">Use it</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {concept.applyScenarios.map((s) => (
                <Card key={s.label} className="flex flex-col gap-1.5 transition-shadow hover:shadow-lg">
                  <Pill tone={clusterMeta.accent} className="w-fit">
                    {LEVEL_LABEL[s.level]}
                  </Pill>
                  <p className="text-sm text-muted">{s.body}</p>
                </Card>
              ))}
            </div>
          </section>

          {csvRow && (
            <p className="text-xs text-muted">
              Sourced from the curriculum: {csvRow.track} → {csvRow.subdomain} → {csvRow.topic} (
              <Link href="/library" className="underline hover:text-foreground">
                browse the full library
              </Link>
              )
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
            <div className="flex gap-2">
              {prev && (
                <Link href={`/learn/${prev.slug}`}>
                  <Button variant="ghost">← {prev.shortLabel}</Button>
                </Link>
              )}
            </div>
            <Button
              onClick={() => bump(concept.slug, { understanding: 70, visualIntuition: 60, application: 45 })}
            >
              Mark as understood
            </Button>
            <div className="flex gap-2">
              {next ? (
                <Link href={`/learn/${next.slug}`}>
                  <Button variant="ghost">{next.shortLabel} →</Button>
                </Link>
              ) : (
                <Link href={`/checkpoint/${concept.cluster}`}>
                  <Button variant="secondary">Final checkpoint →</Button>
                </Link>
              )}
            </div>
          </div>

          {isLastInCluster && (
            <Card accent={clusterMeta.accent} className="text-center">
              <p className="text-sm">
                You&apos;ve reached the end of <strong>{clusterLabel}</strong>.
              </p>
              <Link href={`/checkpoint/${concept.cluster}`} className="mt-2 inline-block">
                <Button>Take the checkpoint →</Button>
              </Link>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 space-y-4">
            <Card>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">On this page</p>
              <nav className="mt-3 space-y-1 text-sm">
                {SECTIONS.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="block rounded-lg px-2 py-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
                  >
                    {s.label}
                  </a>
                ))}
              </nav>
            </Card>

            <Card accent={clusterMeta.accent}>
              <div className="flex items-center gap-2.5">
                <span className={`grid size-8 place-items-center rounded-lg text-sm text-white ${colors.solid}`}>
                  {clusterMeta.icon}
                </span>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">{clusterLabel}</p>
              </div>
              <p className="mt-2 text-sm">
                Concept {positionInCluster} of {clusterConcepts.length}
              </p>
              {concept.prereqs.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-muted">Builds on</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {concept.prereqs.map((p) => {
                      const pc = getConcept(p);
                      return (
                        pc && (
                          <Link key={p} href={`/learn/${p}`}>
                            <Pill className="hover:bg-accent-soft hover:text-accent">{pc.shortLabel}</Pill>
                          </Link>
                        )
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          </div>
        </aside>
      </div>
    </div>
  );
}
