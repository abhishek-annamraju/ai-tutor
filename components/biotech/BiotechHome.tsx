"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { isLearned, nextInTrack } from "@/lib/programs";
import { BIOTECH_TOPIC_COUNT, BIOTECH_TRACKS, isBiotechSlug } from "@/lib/biotech/topics";
import { findSubTopic } from "@/lib/topics";

const MAX_RESULTS = 30;

/** The biotech program's front door: where you are, what's next, and all 19 tracks. */
export function BiotechHome() {
  const mounted = useHasMounted();
  const stored = useMasteryStore((s) => s.concepts);
  const last = useMasteryStore((s) => s.lastConceptSlug);
  const [query, setQuery] = useState("");

  const concepts = useMemo(() => (mounted ? stored : {}), [mounted, stored]);
  const learned = (slugs: { slug: string }[]) => slugs.filter((t) => isLearned(concepts, t.slug)).length;
  const total = BIOTECH_TRACKS.reduce((n, t) => n + learned(t.topics), 0);

  const lastTrack = mounted && last && isBiotechSlug(last) ? findSubTopic(last)?.subdomain.track : undefined;
  const next =
    (lastTrack && nextInTrack(lastTrack, concepts, last)) ||
    BIOTECH_TRACKS.map((t) => nextInTrack(t.name, concepts)).find(Boolean);

  const q = query.trim().toLowerCase();
  const results = useMemo(
    () =>
      q.length < 2
        ? []
        : BIOTECH_TRACKS.flatMap((t) =>
            t.subdomains.flatMap((s) =>
              s.topics.filter((x) => x.title.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)).map((x) => ({ ...x, where: `${t.name} · ${s.name}` }))
            )
          ),
    [q]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Biotech &amp; Drug Discovery</h1>
      <p className="mt-3 max-w-2xl text-muted text-pretty">
        From how DNA becomes protein to how a medicine reaches a patient. {BIOTECH_TOPIC_COUNT.toLocaleString()} short lessons in plain
        language, across {BIOTECH_TRACKS.length} tracks. No biology background needed.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
        {next && (
          <Link href={`/learn/${next.slug}`}>
            <Button className="text-left">{total > 0 ? "Continue" : "Start"}: {next.title} →</Button>
          </Link>
        )}
        <p className="text-sm text-muted">
          <b className="text-foreground">{total.toLocaleString()}</b> of {BIOTECH_TOPIC_COUNT.toLocaleString()} learned
        </p>
      </div>

      <label htmlFor="biotech-search" className="mt-10 block text-sm font-medium">Find a topic</label>
      <input
        id="biotech-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="CRISPR, half-life, tumour…"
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
          {BIOTECH_TRACKS.map((t) => {
            const n = learned(t.topics);
            const here = t.name === lastTrack;
            return (
              <li key={t.slug}>
                <Link href={`/biotech/${t.slug}`} className={`flex h-full flex-col rounded-2xl border p-5 transition-colors hover:border-accent/60 ${here ? "border-accent bg-accent-soft" : "border-border bg-surface"}`}>
                  <span className="text-sm text-muted">{t.number}{here && " · you are here"}</span>
                  <span className="mt-1 font-semibold text-balance">{t.name}</span>
                  <span className="mt-1 text-sm text-muted">{t.subdomains.length} subdomains</span>
                  <span className="mt-auto block pt-4">
                    <ProgressBar value={(n / t.topics.length) * 100} />
                    <span className="mt-1.5 block text-xs text-muted">{n === t.topics.length ? "✓ Track complete" : `${n} of ${t.topics.length} learned`}</span>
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
