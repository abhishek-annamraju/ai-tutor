import { clsx } from "clsx";
import type { ReactNode } from "react";
import { ACCENT_CLASSES, type CardAccentKey } from "@/lib/theme";

export function Card({
  children,
  className,
  accent,
}: {
  children: ReactNode;
  className?: string;
  /** Tints the card's background/border with a theme color instead of the default white/gray. */
  accent?: CardAccentKey;
}) {
  const tone = accent
    ? `${ACCENT_CLASSES[accent].soft} border-2 ${ACCENT_CLASSES[accent].border}`
    : "bg-surface border border-border";
  return (
    <div className={clsx("card-shadow rounded-2xl p-5 sm:p-6", tone, className)}>{children}</div>
  );
}

export function Pill({
  children,
  tone = "default",
  className,
}: {
  children: ReactNode;
  tone?: "default" | "accent" | "accent-2" | "success" | "warning" | "danger" | "light";
  className?: string;
}) {
  const tones: Record<string, string> = {
    default: "bg-surface-2 text-muted",
    accent: "bg-accent-soft text-accent",
    "accent-2": "bg-accent-2-soft text-accent-2",
    success: "bg-[var(--success-soft)] text-success",
    warning: "bg-[var(--warning-soft)] text-warning",
    danger: "bg-[var(--danger-soft)] text-danger",
    light: "bg-white/20 text-white",
  };
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
