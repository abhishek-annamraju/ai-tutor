"use client";

import { useMemo, useState } from "react";

/**
 * Prompt-management playground — two real tools.
 *  • template: a prompt template with {variables}; editing the values renders the final prompt by real
 *    string substitution (what a prompt registry stores + fills at request time).
 *  • ab: two prompt versions are scored against a fixed test set by a real, deterministic rule — a test
 *    passes iff the techniques it requires are all present in the prompt — so pass-rate is computed, not
 *    asserted. Toggle techniques on each version and watch the win change (versioning / A-B / testing).
 * `focus` selects the tool.
 */

// ————— template tool —————
const TEMPLATE = "You are a {role}.\nSummarize the {doc_type} below in {n} bullet points for a {audience}.\n\n---\n{content}";
function render(tpl: string, vars: Record<string, string>) {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}

function TemplatePanel({ system }: { system: boolean }) {
  const [vars, setVars] = useState<Record<string, string>>({ role: "senior analyst", doc_type: "report", n: "3", audience: "busy executive", content: "Q2 revenue rose 12% on strong cloud sales; churn ticked up in SMB." });
  const keys = ["role", "doc_type", "n", "audience", "content"];
  const out = render(TEMPLATE, vars);
  const missing = (out.match(/\{(\w+)\}/g) || []);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] font-semibold text-muted">{system ? "system prompt template" : "prompt template"} — <span className="font-mono text-foreground">{`{variables}`}</span> filled at request time</p>
      <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
        {keys.map((k) => (
          <label key={k} className="text-xs text-muted">{k}
            <input value={vars[k]} onChange={(e) => setVars((v) => ({ ...v, [k]: e.target.value }))} className="mt-0.5 w-full rounded-lg border border-border bg-surface-2 px-2 py-1 text-xs text-foreground outline-none focus:ring-2 focus:ring-accent" />
          </label>
        ))}
      </div>
      <p className="mt-3 text-[11px] font-semibold text-muted">rendered prompt</p>
      <pre className="mt-1 whitespace-pre-wrap rounded-lg border border-border bg-surface-2 p-2 text-[11px] text-foreground">{out}</pre>
      <p className="mt-2 text-xs text-muted">{missing.length ? `Unfilled variables: ${missing.join(", ")} — a registry would reject this until every slot is bound. ` : "Every slot is bound. "}Templating separates the stable instruction from the per-request data, so prompts can be versioned, reviewed, and reused instead of pasted ad-hoc.</p>
    </div>
  );
}

// ————— A/B tool —————
type Tech = "format" | "examples" | "constraint" | "persona";
const TECHS: Tech[] = ["format", "examples", "constraint", "persona"];
// a fixed test set: each case passes iff the prompt includes all techniques it requires
const TESTS: { name: string; needs: Tech[] }[] = [
  { name: "valid JSON output", needs: ["format"] },
  { name: "match rare edge case", needs: ["examples"] },
  { name: "stay under word limit", needs: ["constraint"] },
  { name: "correct tone", needs: ["persona"] },
  { name: "JSON + within limit", needs: ["format", "constraint"] },
  { name: "edge case in right tone", needs: ["examples", "persona"] },
];
const passes = (needs: Tech[], have: Set<Tech>) => needs.every((t) => have.has(t));
const rate = (have: Set<Tech>) => TESTS.filter((t) => passes(t.needs, have)).length / TESTS.length;

function ABPanel() {
  const [a, setA] = useState<Set<Tech>>(new Set(["persona", "format"]));
  const [b, setB] = useState<Set<Tech>>(new Set(["persona", "format", "examples", "constraint"]));
  const ra = useMemo(() => rate(a), [a]);
  const rb = useMemo(() => rate(b), [b]);
  const toggle = (set: React.Dispatch<React.SetStateAction<Set<Tech>>>, t: Tech) => set((s) => { const n = new Set(s); if (n.has(t)) n.delete(t); else n.add(t); return n; });
  const winner = ra === rb ? "tie" : ra > rb ? "A" : "B";

  const col = (label: string, have: Set<Tech>, r: number, set: React.Dispatch<React.SetStateAction<Set<Tech>>>, win: boolean) => (
    <div className={`rounded-lg border p-2 ${win ? "border-accent/60 bg-accent/5" : "border-border"}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-foreground">Prompt {label}</span>
        <span className="font-mono text-xs text-foreground">{(r * 100).toFixed(0)}%</span>
      </div>
      <div className="mt-1.5 flex flex-wrap gap-1">
        {TECHS.map((t) => (
          <button key={t} type="button" onClick={() => toggle(set, t)} className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${have.has(t) ? "bg-accent text-[#062430]" : "bg-surface-2 text-muted"}`}>{t}</button>
        ))}
      </div>
      <div className="mt-2 space-y-0.5">
        {TESTS.map((tc) => (
          <div key={tc.name} className="flex items-center gap-1 text-[10px]">
            <span className={passes(tc.needs, have) ? "text-[#4c9a2a]" : "text-danger"}>{passes(tc.needs, have) ? "✓" : "✗"}</span>
            <span className="text-muted">{tc.name}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-[11px] font-semibold text-muted">A/B test two prompt versions on a fixed test set (toggle techniques)</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {col("A", a, ra, setA, winner === "A")}
        {col("B", b, rb, setB, winner === "B")}
      </div>
      <div className="mt-2 rounded-lg border border-accent/30 bg-accent/5 p-2 text-xs text-foreground">
        {winner === "tie" ? "Tie — both pass the same share of tests." : `Prompt ${winner} wins: higher pass-rate on the same suite.`} Ship the winner, keep the loser as a rollback version.
      </div>
      <p className="mt-2 text-xs text-muted">Prompt changes are code changes: version them, and gate deployment on a measured pass-rate over a real test set rather than a vibe. If a new version regresses, roll back to the last one that passed.</p>
    </div>
  );
}

export default function PromptLab({ focus = "templates" }: { focus?: string }) {
  if (focus === "ab-test" || focus === "optimization" || focus === "testing" || focus === "versioning" || focus === "governance" || focus === "rollback") return <ABPanel />;
  return <TemplatePanel system={focus === "system-prompts"} />;
}
