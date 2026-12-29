"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { isLearned, nextInTrack } from "@/lib/programs";
import { BIOTECH_TRACKS, getBiotechTrack } from "@/lib/biotech/topics";

/** One track: every subdomain and topic in order, with what's learned and what's next. */
export function BiotechTrackView({ slug }: { slug: string }) {
  const track = getBiotechTrack(slug)!;
  const mounted = useHasMounted();
  const stored = useMasteryStore((s) => s.concepts);
  const concepts = mounted ? stored : {};
  const last = useMasteryStore((s) => s.lastConceptSlug);
  const next = nextInTrack(track.name, concepts, mounted ? last : undefined);
  const count = (topics: { slug: string }[]) => topics.filter((t) => isLearned(concepts, t.slug)).length;
  const learned = count(track.topics);
  const following = BIOTECH_TRACKS[track.number];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/biotech" className="text-sm text-muted hover:text-foreground">← All biotech tracks</Link>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance">{track.name}</h1>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
        {next ? (
          <Link href={`/learn/${next.slug}`}>
            <Button className="text-left">{learned > 0 ? "Continue" : "Start"}: {next.title} →</Button>
          </Link>
        ) : (
          following && (
            <Link href={`/biotech/${following.slug}`}>
              <Button className="text-left">Next track: {following.name} →</Button>
            </Link>
          )
        )}
        <p className="text-sm text-muted"><b className="text-foreground">{learned}</b> of {track.topics.length} learned</p>
      </div>

      <div className="mt-10 space-y-10">
        {track.subdomains.map((s) => (
          <section key={s.slug} aria-labelledby={s.slug}>
            <div className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
              <h2 id={s.slug} className="text-lg font-semibold">{s.name}</h2>
              <span className="shrink-0 text-sm text-muted">{count(s.topics)} of {s.topics.length}</span>
            </div>
            <ol className="mt-2 grid gap-x-8 sm:grid-cols-2">
              {s.topics.map((t, i) => {
                const done = isLearned(concepts, t.slug);
                const isNext = next?.slug === t.slug;
                return (
                  <li key={t.slug}>
                    <Link
                      href={`/learn/${t.slug}`}
                      prefetch={false}
                      className={`flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 hover:bg-surface-2 ${isNext ? "bg-accent-soft font-medium" : ""}`}
                    >
                      <span className={`w-6 shrink-0 text-right text-sm tabular-nums ${done ? "text-success" : "text-muted"}`}>{done ? "✓" : i + 1}</span>
                      <span className="min-w-0 flex-1">{t.title}{done && <span className="sr-only"> (learned)</span>}</span>
                      {isNext && <span className="shrink-0 text-xs text-accent">next</span>}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
