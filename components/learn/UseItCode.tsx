"use client";

import { Fragment, useState, type ReactNode } from "react";
import { getCodeSamples } from "@/lib/codeSamples";
import { ACCENT_CLASSES, type CardAccentKey } from "@/lib/theme";
import type { ConceptMeta } from "@/lib/concepts";

// A tiny, dependency-free Python tokenizer — just enough to tint comments, strings, numbers
// and keywords in the icy theme. Not a full parser; it never throws on odd input.
const KEYWORDS =
  "import|from|as|for|in|def|return|print|None|True|False|with|if|else|elif|while|class|and|or|not|lambda|range";
const TOKEN = new RegExp(
  `(#[^\\n]*)|("""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')|(\\b\\d+\\.?\\d*\\b)|(\\b(?:${KEYWORDS})\\b)`,
  "g"
);
const COLORS = ["#6f8a99", "#a6d98b", "#f3b562", "#7adcf2"]; // comment, string, number, keyword

function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code)) !== null) {
    if (m.index > last) out.push(<Fragment key={key++}>{code.slice(last, m.index)}</Fragment>);
    const groupIndex = [1, 2, 3, 4].find((g) => m![g] !== undefined) ?? 1;
    out.push(
      <span key={key++} style={{ color: COLORS[groupIndex - 1], fontStyle: groupIndex === 1 ? "italic" : undefined }}>
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
  }
  if (last < code.length) out.push(<Fragment key={key++}>{code.slice(last)}</Fragment>);
  return out;
}

/**
 * "In real code" — the same concept shown in the libraries a practitioner actually uses, as a
 * tabbed panel with a copy button. Reference material, so it sits after the graded mission.
 */
export function UseItCode({ concept, accent }: { concept: ConceptMeta; accent: CardAccentKey }) {
  const samples = getCodeSamples(concept.slug);
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const colors = ACCENT_CLASSES[accent];

  if (samples.length === 0) return null;
  const current = samples[Math.min(active, samples.length - 1)];

  async function copy() {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked (e.g. insecure context) — nothing to do but leave the button as-is.
    }
  }

  return (
    <div className="mt-6">
      <h3 className="text-base font-semibold">🧑‍💻 In real code</h3>
      <p className="mb-3 text-sm text-muted">The same idea, in the tools you&apos;ll actually use.</p>

      <div className="overflow-hidden rounded-xl border border-border bg-surface-2">
        <div className="flex flex-wrap items-center gap-1.5 border-b border-border p-2">
          {samples.map((s, i) => (
            <button
              key={s.lib + i}
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={i === active}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                i === active ? `${colors.solid} text-white` : "bg-surface text-muted hover:text-foreground"
              }`}
            >
              {s.lib}
            </button>
          ))}
          <button
            type="button"
            onClick={copy}
            className="ml-auto rounded-md px-2 py-1 text-xs text-muted transition-colors hover:text-foreground"
          >
            {copied ? "✓ Copied" : "Copy"}
          </button>
        </div>

        <p className="px-4 pt-3 text-xs text-muted">{current.label}</p>
        <pre className="overflow-x-auto px-4 pb-4 pt-2 text-[13px] leading-relaxed">
          <code className="font-mono text-foreground">{highlight(current.code)}</code>
        </pre>
      </div>
    </div>
  );
}
