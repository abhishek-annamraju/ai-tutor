"use client";

import { clsx } from "clsx";
import { CorrectBurst } from "@/components/ui/CorrectBurst";
import type { QuizQuestion } from "@/lib/biotech/quiz";

/** One multiple-choice question. Once answered it locks, and a wrong pick says what it really described. */
export function Question({ q, chosen, onChoose }: { q: QuizQuestion; chosen?: number; onChoose: (i: number) => void }) {
  const done = chosen !== undefined;
  const right = q.options[q.answer];
  return (
    <fieldset>
      <legend className="text-lg font-semibold leading-snug text-balance">{q.prompt}</legend>
      {q.quote && <blockquote className="mt-2 text-base text-muted">“{q.quote}”</blockquote>}
      <div className="relative mt-4 space-y-2">
        <CorrectBurst burstKey={chosen === q.answer ? 1 : 0} />
        {q.options.map((o, i) => {
          const correct = done && i === q.answer;
          const wrong = done && i === chosen && !correct;
          return (
            <button
              key={i}
              type="button"
              disabled={done}
              aria-pressed={i === chosen}
              onClick={() => onChoose(i)}
              className={clsx(
                "flex w-full items-start gap-3 rounded-xl border-2 px-4 py-3 text-left transition-colors disabled:cursor-default",
                correct ? "border-success bg-success/10" : wrong ? "border-danger bg-danger/10" : "border-border bg-surface",
                !done && "hover:border-accent/50"
              )}
            >
              <span className="flex-1">{o.text}</span>
              {(correct || wrong) && (
                <span className={`shrink-0 text-sm font-semibold ${correct ? "text-success" : "text-danger"}`}>{correct ? "✓ Right" : "✕ Your pick"}</span>
              )}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-3 text-sm text-muted">
        {done &&
          (chosen === q.answer
            ? "That's the one."
            : q.options[chosen].text === q.options[chosen].from
              ? `It belongs to “${right.from}”.`
              : `The one you picked belongs to “${q.options[chosen].from}”.`)}
      </p>
    </fieldset>
  );
}
