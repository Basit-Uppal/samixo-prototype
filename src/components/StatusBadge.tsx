"use client";

export type StatusVariant =
  | "Active"
  | "Inactive"
  | "Suspended"
  | "Processing"
  | "Needs Review"
  | "On track"
  | "Needs review"
  | "At risk"
  | "Completed"
  | "HITL required"
  | "Running"
  | "Approved"
  | "Pending Review"
  | "Extraction Failed"
  | "Flagged"
  | "Draft"
  | "In Review"
  | "Awaiting Sign-off"
  | "Closed";

const VARIANT_STYLES: Record<string, string> = {
  Active: "bg-[var(--color-primary)]/10 text-[var(--color-primary)]",
  Inactive: "bg-[var(--color-muted)]/15 text-muted",
  Suspended: "bg-[var(--color-danger)]/10 text-[var(--color-danger)]",
  Processing: "bg-[var(--color-secondary)]/10 text-[var(--color-secondary)]",
  "Needs Review": "bg-[var(--color-warning)]/10 text-[var(--color-warning)]",
  "Needs review": "bg-[var(--color-warning)]/10 text-[var(--color-warning)]",
  "On track": "bg-[var(--color-success)]/10 text-[var(--color-success)]",
  "At risk": "bg-[var(--color-danger)]/10 text-[var(--color-danger)]",
  Completed: "bg-[var(--color-success)]/10 text-[var(--color-success)]",
  "HITL required": "bg-[var(--color-warning)]/15 text-[var(--color-warning)]",
  Running: "bg-[var(--color-secondary)]/10 text-[var(--color-secondary)]",
  Approved: "bg-[var(--color-success)]/10 text-[var(--color-success)]",
  "Pending Review": "bg-[var(--color-warning)]/10 text-[var(--color-warning)]",
  "Extraction Failed": "bg-[var(--color-danger)]/10 text-[var(--color-danger)]",
  Flagged: "bg-[var(--color-warning)]/10 text-[var(--color-warning)]",
  Draft: "bg-[var(--color-muted)]/15 text-muted",
  "In Review": "bg-[var(--color-warning)]/10 text-[var(--color-warning)]",
  "Awaiting Sign-off": "bg-[var(--color-secondary)]/10 text-[var(--color-secondary)]",
  Closed: "bg-[var(--color-success)]/10 text-[var(--color-success)]",
};

export function StatusBadge({ status }: { status: StatusVariant | string }) {
  const style =
    VARIANT_STYLES[status] ??
    "bg-[var(--color-muted)]/15 text-muted";

  return (
    <span
      className={`inline-flex items-center rounded-badge px-2 py-0.5 text-xs font-medium ${style}`}
    >
      {status}
    </span>
  );
}
