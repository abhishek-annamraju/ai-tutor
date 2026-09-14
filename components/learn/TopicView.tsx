"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, Pill } from "@/components/ui/Card";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { MasteryRing } from "@/components/ui/ProgressBar";
import { ChatPanel } from "@/components/ui/ChatPanel";
import { VisualizationFor } from "@/components/visualizations";
import { useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { CLUSTERS, CONCEPT_ORDER, getClusterConcepts, getConcept, type ConceptMeta } from "@/lib/concepts";
import type { CurriculumRow } from "@/lib/curriculum";

const LEVEL_LABEL: Record<string, string> = {
  toy: "Toy example",
  ml: "In ML",
  "real-world": "Real-world",
  job: "On the job",
};

export function TopicView({ concept, csvRow }: { concept: ConceptMeta; csvRow?: CurriculumRow }) {
  const visit = useMasteryStore((s) => s.visit);
  const bump = useMasteryStore((s) => s.bump);
  const overall = useMasteryStore((s) => s.concepts[concept.slug]?.overall ?? 0);
  const mounted = useHasMounted();
  const [predictionRevealed, setPredictionRevealed] = useState(false);

  useEffect(() => {
    visit(concept.slug);
  }, [concept.slug, visit]);

  const clusterConcepts = getClusterConcepts(concept.cluster);
  const clusterLabel = CLUSTERS.find((c) => c.id === concept.cluster)?.label;
  const isLastInCluster = clusterConcepts.at(-1)?.slug === concept.slug;

  const orderIdx = CONCEPT_ORDER.indexOf(concept.slug);
  const prev = orderIdx > 0 ? getConcept(CONCEPT_ORDER[orderIdx - 1]) : undefined;
  const next = orderIdx < CONCEPT_ORDER.length - 1 ? getConcept(CONCEPT_ORDER[orderIdx + 1]) : undefined;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Link href="/learn" className="hover:text-foreground">
          Learn
        </Link>
        <span>/</span>
        <span>{clusterLabel}</span>
      </div>

      <div className="mt-3 flex items-start justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight text-balance">{concept.title}</h1>
        <MasteryRing value={mounted ? overall : 0} />
      </div>

      {/* Context */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-8 rounded-2xl border border-accent/30 bg-accent-soft p-6"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">Why this matters</p>
        <p className="mt-2 text-lg leading-relaxed text-balance">{concept.context.hook}</p>
        <p className="mt-3 text-sm font-medium text-accent">{concept.context.question}</p>
      </motion.section>

      {/* Learn */}
      <section className="mt-10">
        <h2 className="mb-4 text-lg font-semibold">Understand it</h2>
        <Accordion items={concept.learnLayers} />
      </section>

      {/* Visualize + Interact */}
      <section className="mt-10">
        <h2 className="mb-1 text-lg font-semibold">See it, then try it</h2>
        <p className="mb-4 text-sm text-muted">{concept.visualizeIntro}</p>
        <Card>
          <VisualizationFor slug={concept.slug} />
        </Card>

        <div className="mt-4 rounded-xl border border-border bg-surface/40 p-4">
          <button
            onClick={() => setPredictionRevealed((r) => !r)}
            className="text-sm font-medium text-accent-2"
          >
            {predictionRevealed ? "Hide" : "Predict before you scroll on →"}
          </button>
          {predictionRevealed && <p className="mt-2 text-sm text-muted">{concept.interactPrompt}</p>}
        </div>
      </section>

      {/* Ask */}
      <section className="mt-10">
        <h2 className="mb-4 text-lg font-semibold">Still confused? Ask the tutor</h2>
        <Card>
          <ChatPanel conceptSlug={concept.slug} suggestedQuestion={concept.interactPrompt} />
        </Card>
      </section>

      {/* Apply */}
      <section className="mt-10">
        <h2 className="mb-4 text-lg font-semibold">Use it</h2>
        <div className="space-y-3">
          {concept.applyScenarios.map((s) => (
            <Card key={s.label} className="flex flex-col gap-1.5">
              <Pill tone="accent" className="w-fit">
                {LEVEL_LABEL[s.level]}
              </Pill>
              <p className="text-sm text-muted">{s.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {csvRow && (
        <p className="mt-8 text-xs text-muted">
          Sourced from the curriculum: {csvRow.track} → {csvRow.subdomain} → {csvRow.topic} (
          <Link href="/library" className="underline hover:text-foreground">
            browse the full library
          </Link>
          )
        </p>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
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
        <Card className="mt-6 border-accent/40 bg-accent-soft text-center">
          <p className="text-sm">
            You&apos;ve reached the end of <strong>{clusterLabel}</strong>.
          </p>
          <Link href={`/checkpoint/${concept.cluster}`} className="mt-2 inline-block">
            <Button>Take the checkpoint →</Button>
          </Link>
        </Card>
      )}
    </div>
  );
}
