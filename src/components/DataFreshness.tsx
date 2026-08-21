"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

type DataFreshnessProps = {
  /** e.g. "2 hours ago" or "As of March 1, 2026 · 2 hours ago" */
  label: string;
  /** Optional custodian line e.g. "Custodian feed: RBC updated 4 hours ago" */
  subLabel?: string;
  onRefresh?: () => void;
};

export function DataFreshness({ label, subLabel, onRefresh }: DataFreshnessProps) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    if (!onRefresh) return;
    setRefreshing(true);
    setTimeout(() => {
      onRefresh();
      setRefreshing(false);
    }, 500);
  };

  return (
    <div className="flex items-center gap-2 text-[11px] text-muted">
      <span>{label}</span>
      {subLabel && <span className="hidden sm:inline">· {subLabel}</span>}
      {onRefresh && (
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="rounded p-1 hover:bg-[var(--color-background)] hover:text-[var(--color-sidebar)] disabled:opacity-50"
          aria-label="Refresh data"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
        </button>
      )}
    </div>
  );
}
