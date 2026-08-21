"use client";

import { useRef, useEffect } from "react";

export type FilterOption = { value: string; label: string };

export type FilterBarFilter = {
  key: string;
  label: string;
  value: string;
  options?: FilterOption[];
  placeholder?: string;
};

export type FilterBarProps = {
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters: FilterBarFilter[];
  onFilterChange: (key: string, value: string) => void;
  activeFilterCount: number;
  onClearAll: () => void;
  resultsLabel: string;
  showSearch?: boolean;
};

export function FilterBar({
  searchPlaceholder = "Search...",
  searchValue,
  onSearchChange,
  filters,
  onFilterChange,
  activeFilterCount,
  onClearAll,
  resultsLabel,
  showSearch = true,
}: FilterBarProps) {
  const searchRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {showSearch && (
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              ref={searchRef}
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-48 rounded-input border border-border bg-surface py-2 pl-9 pr-8 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:bg-[var(--color-background)]"
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>
        )}
        {filters.map((f) => (
          <select
            key={f.key}
            value={f.value}
            onChange={(e) => onFilterChange(f.key, e.target.value)}
            className="rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">{f.placeholder ?? f.label}</option>
            {f.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ))}
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-sm text-primary hover:underline"
          >
            Clear all
          </button>
        )}
      </div>
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {filters
            .filter((f) => f.value !== "" && f.value !== "all")
            .map((f) => (
              <span
                key={f.key}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-[var(--color-background)] px-2 py-0.5 text-xs"
              >
                {f.label}: {f.options?.find((o) => o.value === f.value)?.label ?? f.value}
                <button
                  type="button"
                  onClick={() => onFilterChange(f.key, "")}
                  className="rounded p-0.5 hover:bg-[var(--color-background)]"
                  aria-label={`Clear ${f.label}`}
                >
                  ×
                </button>
              </span>
            ))}
        </div>
      )}
      <p className="text-sm text-muted">{resultsLabel}</p>
    </div>
  );
}
