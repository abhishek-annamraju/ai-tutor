export type CardAccentKey = "accent" | "accent-2" | "warning" | "danger";

/** Playful chili-scale difficulty badge shown next to a concept's read time. */
export const DIFFICULTY_META: Record<
  "mild" | "medium" | "spicy",
  { label: string; emoji: string; tone: "success" | "warning" | "danger" }
> = {
  mild: { label: "Mild", emoji: "🌶️", tone: "success" },
  medium: { label: "Medium spice", emoji: "🌶️🌶️", tone: "warning" },
  spicy: { label: "Brain-melter", emoji: "🌶️🌶️🌶️", tone: "danger" },
};

export const ACCENT_CLASSES: Record<
  CardAccentKey,
  { soft: string; text: string; solid: string; border: string }
> = {
  accent: {
    soft: "bg-accent-soft",
    text: "text-accent",
    solid: "bg-accent",
    border: "border-accent/30",
  },
  "accent-2": {
    soft: "bg-accent-2-soft",
    text: "text-accent-2",
    solid: "bg-accent-2",
    border: "border-accent-2/30",
  },
  warning: {
    soft: "bg-[var(--warning-soft)]",
    text: "text-warning",
    solid: "bg-warning",
    border: "border-warning/30",
  },
  danger: {
    soft: "bg-[var(--danger-soft)]",
    text: "text-danger",
    solid: "bg-danger",
    border: "border-danger/30",
  },
};
