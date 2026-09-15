export type CardAccentKey = "accent" | "accent-2" | "warning" | "danger";

export const ACCENT_CLASSES: Record<
  CardAccentKey,
  { soft: string; text: string; solid: string; border: string; borderSolid: string }
> = {
  accent: {
    soft: "bg-accent-soft",
    text: "text-accent",
    solid: "bg-accent",
    border: "border-accent/30",
    borderSolid: "border-accent",
  },
  "accent-2": {
    soft: "bg-accent-2-soft",
    text: "text-accent-2",
    solid: "bg-accent-2",
    border: "border-accent-2/30",
    borderSolid: "border-accent-2",
  },
  warning: {
    soft: "bg-[var(--warning-soft)]",
    text: "text-warning",
    solid: "bg-warning",
    border: "border-warning/30",
    borderSolid: "border-warning",
  },
  danger: {
    soft: "bg-[var(--danger-soft)]",
    text: "text-danger",
    solid: "bg-danger",
    border: "border-danger/30",
    borderSolid: "border-danger",
  },
};
