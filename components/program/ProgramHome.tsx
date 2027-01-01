"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { PROGRAMS, TRACKS, activeTrack, isLearned, lastVisitedIn, lessonsInProgram, nextInProgram, type ProgramId } from "@/lib/programs";

const MAX_RESULTS = 30;

/** A program's front door: where you are, what's next, and every track. */
export function ProgramHome({ program }: { program: ProgramId }) {
  const { name, blurb, browse } = PROGRAMS[program];
  const tracks = TRACKS[program];
  const mounted = useHasMounted();
  const stored = useMasteryStore((s) => s.concepts);
  const [query, setQuery] = useState("");

  const concepts = useMemo(() => (mounted ? stored : {}), [mounted, stored]);
  const learned = (slugs: { slug: string }[]) => slugs.filter((t) => isLearned(concepts, t.slug)).length;
  const lessons = useMemo(() => lessonsInProgram(program), [program]);
  const total = lessons.filter((slug) => isLearned(concepts, slug)).length;

  const lastTrack = lastVisitedIn(program, concepts) && activeTrack(program, concepts);
  const next = nextInProgram(program, concepts)?.topic;

  const q = query.trim().toLowerCase();
  const results = useMemo(
    () =>
      q.length < 2
        ? []
        : tracks.flatMap((t) =>
            t.subdomains.flatMap((s) =>
              s.topics.filter((x) => x.hasLesson && (x.title.toLowerCase().includes(q) || s.name.toLowerCase().includes(q))).map((x) => ({ ...x, where: `${t.name} · ${s.name}` }))
            )
          ),
    [q, tracks]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{name}</h1>
      <p className="mt-3 max-w-2xl text-muted text-pretty">
        {blurb} {lessons.length.toLocaleString("en-US")} short lessons across {tracks.length} tracks.
        {program === "ai-ml" && <> New here? The <Link href="/learn" className="text-accent hover:underline">12 core concepts</Link> are the best place to start.</>}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
        {next && (
          <Link href={`/learn/${next.slug}`}>
            <Button className="text-left">{total > 0 ? "Continue" : "Start"}: {next.title} →</Button>
          </Link>
        )}
        <p className="text-sm text-muted">
          <b className="text-foreground">{total.toLocaleString()}</b> of {lessons.length.toLocaleString("en-US")} learned
        </p>
      </div>

      <label htmlFor="topic-search" className="mt-10 block text-sm font-medium">Find a topic</label>
      <input
        id="topic-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={program === "biotech" ? "CRISPR, half-life, tumour…" : "attention, overfitting, LoRA…"}
        className="mt-2 w-full max-w-xl rounded-full border border-border bg-surface px-4 py-2.5 outline-none focus:ring-2 focus:ring-accent"
      />

      {q.length >= 2 ? (
        <section aria-live="polite" className="mt-6">
          <p className="text-sm text-muted">
            {results.length === 0 ? `Nothing matches “${query.trim()}”. Try a shorter word.` : `${results.length} ${results.length === 1 ? "topic" : "topics"}${results.length > MAX_RESULTS ? `, showing the first ${MAX_RESULTS}` : ""}`}
          </p>
          <ul className="mt-3 divide-y divide-border">
            {results.slice(0, MAX_RESULTS).map((r) => (
              <li key={r.slug}>
                <Link href={`/learn/${r.slug}`} prefetch={false} className="block py-3 hover:text-accent">
                  <span className="font-medium">{isLearned(concepts, r.slug) && "✓ "}{r.title}</span>
                  <span className="block text-sm text-muted">{r.where}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tracks.map((t) => {
            const n = learned(t.topics);
            const ready = t.topics.filter((x) => x.hasLesson).length;
            const here = t.name === lastTrack;
            return (
              <li key={t.slug}>
                <Link href={`${browse}/${t.slug}`} className={`flex h-full flex-col rounded-2xl border p-5 transition-colors hover:border-accent/60 ${here ? "border-accent bg-accent-soft" : "border-border bg-surface"}`}>
                  <span className="text-sm text-muted">{t.number}{here && " · you are here"}</span>
                  <span className="mt-1 font-semibold text-balance">{t.name}</span>
                  <span className="mt-1 text-sm text-muted">{t.subdomains.length} subdomains</span>
                  <span className="mt-auto block pt-4">
                    <ProgressBar value={(n / ready) * 100} />
                    <span className="mt-1.5 block text-xs text-muted">{n === ready ? "✓ Track complete" : `${n} of ${ready} learned`}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
