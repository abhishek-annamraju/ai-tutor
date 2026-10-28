"use client";

import { useMemo, useState } from "react";
import { clsx } from "clsx";
import { Card, Pill } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { allAnalogies, ANALOGY_TOPICS } from "@/lib/analogy/analogies";
import { WORLD_IDS, WORLDS } from "@/lib/analogy/worlds";
import {
  entryKey,
  exportMergedJson,
  readOverrides,
  resolve,
  writeOverrides,
  type ReviewOverride,
} from "@/lib/analogy/review";

/**
 * Internal review page for the AI-generated analogy cards. Read every card (topic × world), edit the
 * prose, mark it reviewed, and export the merged JSON to commit back to data/analogies.json. Edits and
 * reviewed flags live in a localStorage overlay (the content ships as a static file).
 */
export function AnalogyReview() {
  const base = useMemo(() => allAnalogies(), []);
  const [overrides, setOverrides] = useState<Record<string, ReviewOverride>>(() => readOverrides());
  const [filter, setFilter] = useState<"all" | "unreviewed">("all");
  const [topicFilter, setTopicFilter] = useState<string>("all");

  const resolved = base.map((e) => resolve(e, overrides));
  const reviewedCount = resolved.filter((e) => e.reviewed).length;

  function update(topicId: string, world: string, patch: ReviewOverride) {
    setOverrides((prev) => {
      const key = entryKey(topicId, world);
      const next = { ...prev, [key]: { ...prev[key], ...patch } };
      writeOverrides(next);
      return next;
    });
  }

  function download() {
    const blob = new Blob([exportMergedJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "analogies.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  const topics = ANALOGY_TOPICS.filter((t) => topicFilter === "all" || t.subdomain === topicFilter);
  const subdomains = [...new Set(ANALOGY_TOPICS.map((t) => t.subdomain))];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Internal review</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Analogy cards</h1>
          <p className="mt-1 text-sm text-muted">
            {reviewedCount}/{resolved.length} reviewed · edits saved in this browser
          </p>
        </div>
        <Button onClick={download}>⬇ Export JSON</Button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-sm"
        >
          <option value="all">All subdomains</option>
          {subdomains.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <div className="inline-flex rounded-full border border-border bg-surface-2 p-1 text-xs">
          {(["all", "unreviewed"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx("rounded-full px-3 py-1 font-medium", filter === f ? "bg-accent text-[#062430]" : "text-muted")}
            >
              {f === "all" ? "All" : "Unreviewed"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 space-y-10">
        {topics.map((t) => {
          const worldEntries = WORLD_IDS.map((w) => resolve(base.find((e) => e.topicId === t.slug && e.world === w)!, overrides)).filter(
            (e) => filter === "all" || !e.reviewed
          );
          if (worldEntries.length === 0) return null;
          return (
            <section key={t.slug}>
              <h2 className="mb-3 text-lg font-semibold">
                {t.title} <span className="text-sm font-normal text-muted">· {t.subdomain} · {t.slug}</span>
              </h2>
              <div className="space-y-4">
                {worldEntries.map((e) => (
                  <Card key={e.world} accent={e.reviewed ? undefined : "warning"}>
                    <div className="mb-3 flex items-center justify-between">
                      <p className="font-semibold">
                        {WORLDS[e.world].emoji} {WORLDS[e.world].label}
                      </p>
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={e.reviewed}
                          onChange={(ev) => update(e.topicId, e.world, { reviewed: ev.target.checked })}
                        />
                        {e.reviewed ? <Pill tone="success">Reviewed</Pill> : <Pill tone="warning">Unreviewed</Pill>}
                      </label>
                    </div>
                    <EditField label="In your world" value={e.analogy} onChange={(v) => update(e.topicId, e.world, { analogy: v })} />
                    <EditField label="What it really is" value={e.definition} onChange={(v) => update(e.topicId, e.world, { definition: v })} />
                    <EditField label="Where this analogy breaks" value={e.breaks} onChange={(v) => update(e.topicId, e.world, { breaks: v })} />
                    <div className="mt-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted">Quick check (edit in the JSON file)</p>
                      <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-muted">
                        {e.quiz.map((q, i) => (
                          <li key={i}>
                            {q.q} <span className="text-success">→ {q.options[q.answer]}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function EditField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="mt-3">
      <label className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={2}
        className="mt-1 w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm leading-relaxed outline-none focus:border-accent/60"
      />
    </div>
  );
}
