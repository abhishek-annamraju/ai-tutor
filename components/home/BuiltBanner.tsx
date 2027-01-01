"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Niv } from "@/components/ui/Niv";
import { useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { CONCEPT_ORDER, getConcept } from "@/lib/concepts";
import { findSubTopic } from "@/lib/topics";
import { PROGRAMS, nextInTrack, programOfSlug } from "@/lib/programs";

/** A concept's lesson counts as done once its understanding dimension is marked (Mark as understood). */
const LESSON_DONE = 70;

/**
 * After "Mark as understood", the learner lands on Home with `?built=<slug>`. This celebrates what they
 * just brought online in the colony and points them straight at the next lesson, then smooth-scrolls to
 * the colony scene. Renders nothing when there's no `built` param.
 */
export function BuiltBanner() {
  const params = useSearchParams();
  const mounted = useHasMounted();
  const concepts = useMasteryStore((s) => s.concepts);
  const built = params.get("built");
  const concept = built ? getConcept(built) : undefined;
  const other = built && !concept ? findSubTopic(built) : undefined; // any lesson beyond the 12 flagship concepts
  const found = !!concept || !!other;

  useEffect(() => {
    if (!found) return;
    const t = setTimeout(
      () => document.getElementById("your-colony")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      120
    );
    return () => clearTimeout(t);
  }, [found]);

  if (!found) return null;

  const title = concept?.title ?? other!.topic.title;
  const structure = concept ? concept.cluster.replace(/-/g, " ") : other!.subdomain.name;

  // The next lesson still to complete (skip the one just built) — in the same track, outside the flagship concepts.
  const nextConcept = CONCEPT_ORDER.find((slug) => slug !== built && (concepts[slug]?.understanding ?? 0) < LESSON_DONE);
  const nextTopic = other && nextInTrack(other.subdomain.track, concepts, built!);
  const next = !mounted
    ? undefined
    : other
      ? nextTopic && { slug: nextTopic.slug, label: nextTopic.title }
      : nextConcept && { slug: nextConcept, label: getConcept(nextConcept)!.shortLabel };

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-8 flex flex-col gap-3 rounded-2xl border border-accent/40 bg-accent-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="flex items-center gap-3">
        <Niv emotion="celebrate" size={64} className="shrink-0" />
        <div>
          <p className="text-sm font-semibold text-foreground">
            <span aria-hidden="true">{concept?.emoji ?? PROGRAMS[programOfSlug(built!)].emoji}</span> {title} is online!
          </p>
          <p className="mt-0.5 text-sm text-muted">
            A new part of your <strong>{structure}</strong> structure just rose in the
            colony below.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {next ? (
          <Link href={`/learn/${next.slug}`}>
            <Button>Next: {next.label} →</Button>
          </Link>
        ) : (
          <Link href={PROGRAMS[programOfSlug(built!)].browse}>
            <Button>All tracks →</Button>
          </Link>
        )}
        <Link href="/" className="text-xs text-muted underline-offset-2 hover:text-foreground hover:underline">
          Dismiss
        </Link>
      </div>
    </motion.div>
  );
}
