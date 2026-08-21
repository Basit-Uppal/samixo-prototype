"use client";

type ConfidenceBarProps = {
  /** 0–100 */
  value: number;
  className?: string;
};

export function ConfidenceBar({ value, className = "" }: ConfidenceBarProps) {
  const pct = Math.max(0, Math.min(100, value));
  const color =
    pct >= 80
      ? "bg-[var(--color-success)]"
      : pct >= 50
      ? "bg-[var(--color-warning)]"
      : "bg-[var(--color-danger)]";

  return (
    <div
      className={`h-2 w-full overflow-hidden rounded-full bg-[var(--color-border)] ${className}`}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ${color}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
