"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Pill } from "@/components/ui/Card";
import type { CurriculumRow } from "@/lib/curriculum";

const PAGE_SIZE = 40;

export function LibraryExplorer({
  rows,
  tracks,
  lessons,
}: {
  rows: CurriculumRow[];
  tracks: string[];
  /** Lesson slug by row id, for the rows that have a lesson. */
  lessons: Record<number, string>;
}) {
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState<string>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [expanded, setExpanded] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (track !== "all" && r.track !== track) return false;
      if (!q) return true;
      return (
        r.topic.toLowerCase().includes(q) ||
        r.subdomain.toLowerCase().includes(q) ||
        r.details.toLowerCase().includes(q)
      );
    });
  }, [rows, query, track]);

  const shown = filtered.slice(0, visible);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisible(PAGE_SIZE);
          }}
          placeholder={`Search all ${rows.length.toLocaleString("en-US")} topics…`}
          className="card-shadow flex-1 rounded-full border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-accent"
        />
        <select
          value={track}
          onChange={(e) => {
            setTrack(e.target.value);
            setVisible(PAGE_SIZE);
          }}
          className="card-shadow rounded-full border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="all">All tracks</option>
          {tracks.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-3 text-xs text-muted">{filtered.length.toLocaleString()} topics</p>

      <div className="mt-4 grid gap-2.5 md:grid-cols-2">
        {shown.map((row) => {
          const isOpen = expanded === row.id;
          return (
            <div key={row.id} className="card-shadow h-fit rounded-xl border border-border bg-surface">
              <button
                onClick={() => setExpanded(isOpen ? null : row.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{row.topic}</p>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {row.track} · {row.subdomain}
                  </p>
                </div>
                <Pill className="shrink-0">#{row.id}</Pill>
              </button>
              {isOpen && (
                <div className="border-t border-border px-4 py-3 text-sm">
                  {lessons[row.id] && (
                    <Link href={`/learn/${lessons[row.id]}`} className="mb-2 inline-block py-1 font-medium text-accent hover:underline">
                      Open the lesson →
                    </Link>
                  )}
                  <p className="whitespace-pre-line text-muted">{row.details || "No notes yet for this topic."}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {visible < filtered.length && (
        <button
          onClick={() => setVisible((v) => v + PAGE_SIZE)}
          className="mt-4 w-full rounded-xl border border-dashed border-border py-3 text-sm text-muted hover:text-foreground"
        >
          Show more ({filtered.length - visible} remaining)
        </button>
      )}
    </div>
  );
}
