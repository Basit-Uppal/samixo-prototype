"use client";

import { StatusBadge } from "./StatusBadge";
import { ConfidenceBar } from "./ConfidenceBar";

export type AgentStatusCardProps = {
  agentType: string;
  clientName: string;
  status: string;
  confidencePercent: number;
  hitlRequired?: boolean;
  onView?: () => void;
  onWhy?: () => void;
};

export function AgentStatusCard({
  agentType,
  clientName,
  status,
  confidencePercent,
  hitlRequired,
  onView,
  onWhy,
}: AgentStatusCardProps) {
  return (
    <div
      className={`min-w-[220px] rounded-card border px-4 py-3 text-sm shadow-card ${
        hitlRequired
          ? "border-[var(--color-warning)] bg-[var(--color-background)]"
          : "border-border bg-surface"
      }`}
    >
      <p className="text-xs font-medium text-muted">{agentType}</p>
      <p className="mt-1 font-medium text-[var(--color-sidebar)]">{clientName}</p>
      <div className="mt-2 flex items-center justify-between gap-2 text-xs">
        <StatusBadge status={status as "Running" | "Completed" | "HITL required"} />
        <span className="text-muted">{confidencePercent}%</span>
      </div>
      <div className="mt-2">
        <ConfidenceBar value={confidencePercent} className="h-1.5" />
      </div>
      <div className="mt-3 flex gap-2 text-xs">
        <button
          type="button"
          onClick={onView}
          className="flex-1 rounded-input border border-border bg-background px-2 py-1 font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
        >
          View
        </button>
        <button
          type="button"
          onClick={onWhy}
          className="flex-1 rounded-input border border-border bg-surface px-2 py-1 font-medium text-muted hover:bg-[var(--color-background)]"
        >
          Why?
        </button>
      </div>
    </div>
  );
}
