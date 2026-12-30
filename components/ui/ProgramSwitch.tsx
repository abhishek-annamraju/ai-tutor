"use client";

import { PROGRAMS } from "@/lib/programs";
import { useProgram, useProgramStore } from "@/lib/program-store";

/** Shows which program you're in; opens the chooser to switch. */
export function ProgramSwitch({ className = "" }: { className?: string }) {
  const p = PROGRAMS[useProgram()];
  const open = useProgramStore((s) => s.openSwitcher);
  return (
    <button
      type="button"
      onClick={open}
      data-tour="program"
      aria-haspopup="dialog"
      aria-label={`Learning ${p.name}. Switch`}
      title="Switch what you're learning"
      className={`shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-medium transition-colors hover:border-accent/60 ${className}`}
    >
      <span aria-hidden="true">{p.emoji}</span>
      {p.short}
      <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 text-muted">
        <path d="M3 4.5 6 1.5l3 3M3 7.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
