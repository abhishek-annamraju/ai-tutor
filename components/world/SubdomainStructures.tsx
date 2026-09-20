"use client";

import Link from "next/link";
import { subdomainsForTrack, type Subdomain } from "@/lib/topics";
import { masteryBuckets, useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";

/**
 * The activated subdomains of a track, each drawn as a structure that rises one part per mastered
 * topic (a part = a topic; it lights when that topic's Learn bucket hits 100). This is the Part-B
 * model from docs/STRUCTURE_SCALING.md, scoped to whichever subdomains are activated so far.
 */
export function SubdomainStructures({ track, hideIntro = false }: { track: string; hideIntro?: boolean }) {
  const mounted = useHasMounted();
  const concepts = useMasteryStore((s) => s.concepts);
  const subs = subdomainsForTrack(track);

  const builtCount = (s: Subdomain) =>
    mounted ? s.topics.filter((t) => masteryBuckets(concepts[t.slug]).learn >= 100).length : 0;

  return (
    <div>
      {!hideIntro && (
        <p className="mb-4 text-sm text-muted">
          Each subdomain is a structure; every topic you master raises one of its parts. Click a lit or
          ready part to build it.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {subs.map((s) => {
          if (s.locked) return <LockedSubdomain key={s.slug} name={s.name} count={s.topics.length} />;
          const built = builtCount(s);
          const total = s.topics.length;
          return (
            <div key={s.slug} className="rounded-2xl border border-border bg-surface/60 p-4">
              <div className="flex items-start gap-4">
                <Tower total={total} built={built} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="truncate font-semibold">{s.name}</h3>
                    <span className="shrink-0 text-xs font-semibold text-accent-2">
                      {built}/{total} parts
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-accent-2 transition-[width] duration-500" style={{ width: `${(built / total) * 100}%` }} />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {s.topics.map((t, i) => {
                      const learn = mounted ? masteryBuckets(concepts[t.slug]).learn : 0;
                      const done = learn >= 100;
                      const chip = (
                        <span
                          className="flex items-center gap-1 rounded-md border px-1.5 py-1 text-[10px] leading-tight"
                          style={{
                            borderColor: done ? "rgba(93,224,230,0.6)" : t.hasLesson ? "var(--border)" : "rgba(93,105,120,0.4)",
                            background: done ? "rgba(93,224,230,0.12)" : "transparent",
                            color: done ? "var(--foreground)" : t.hasLesson ? "var(--foreground)" : "var(--muted)",
                            opacity: t.hasLesson ? 1 : 0.6,
                          }}
                          title={t.hasLesson ? t.title : `${t.title} — activating soon`}
                        >
                          <span aria-hidden="true">{done ? "✓" : `${i + 1}`}</span>
                          <span className="max-w-[92px] truncate">{t.title}</span>
                        </span>
                      );
                      return t.hasLesson ? (
                        <Link key={t.slug} href={`/learn/${t.slug}`} className="hover:-translate-y-0.5 transition-transform">
                          {chip}
                        </Link>
                      ) : (
                        <span key={t.slug}>{chip}</span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** A subscription-gated subdomain: shown as a locked structure that links to pricing to unlock. */
function LockedSubdomain({ name, count }: { name: string; count: number }) {
  return (
    <Link
      href="/pricing"
      className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-border bg-surface/40 p-4 transition-colors hover:border-accent/50"
      aria-label={`${name} — locked. Subscribe to unlock.`}
    >
      <div className="grid size-12 shrink-0 place-items-center rounded-xl border border-border bg-surface-2 text-xl" aria-hidden="true">
        🔒
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate font-semibold text-muted">{name}</h3>
          <span className="shrink-0 text-xs text-muted">{count} topics</span>
        </div>
        <p className="mt-1 text-xs text-muted">
          <span className="font-semibold text-accent">Subscribe to unlock →</span> this structure and its topics.
        </p>
      </div>
    </Link>
  );
}

/** A little tower whose N tiers fill from the bottom as parts come online. */
function Tower({ total, built }: { total: number; built: number }) {
  const W = 54;
  const tierH = Math.max(6, Math.min(12, Math.floor(120 / total)));
  const gap = 2;
  const H = total * (tierH + gap) + 10;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="shrink-0" aria-hidden="true">
      {/* base */}
      <ellipse cx={W / 2} cy={H - 4} rx={W / 2 - 3} ry={4} fill="rgba(93,224,230,0.15)" />
      {Array.from({ length: total }, (_, i) => {
        const lit = i < built;
        // widest at the bottom, tapering slightly upward
        const t = i / total;
        const w = W - 8 - t * 14;
        const x = (W - w) / 2;
        const y = H - 8 - (i + 1) * (tierH + gap);
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={w}
            height={tierH}
            rx={2}
            fill={lit ? "url(#towerLit)" : "var(--surface-2)"}
            stroke={lit ? "rgba(216,250,255,0.5)" : "var(--border)"}
            strokeWidth={0.8}
          />
        );
      })}
      <defs>
        <linearGradient id="towerLit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d8faff" />
          <stop offset="100%" stopColor="#5de0e6" />
        </linearGradient>
      </defs>
    </svg>
  );
}
