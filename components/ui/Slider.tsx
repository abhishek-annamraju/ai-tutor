"use client";

export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  valueLabel,
  accent = "accent",
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  valueLabel?: string;
  accent?: "accent" | "accent-2";
}) {
  return (
    <label className="block select-none">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="text-muted">{label}</span>
        <span className="font-mono font-medium text-foreground">
          {valueLabel ?? value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-2 accent-current"
        style={{ color: accent === "accent" ? "var(--accent)" : "var(--accent-2)" }}
      />
    </label>
  );
}
