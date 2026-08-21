"use client";

import { useState } from "react";
import { StatusBadge } from "./StatusBadge";

export type Column<T> = {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
};

type DataTableProps<T extends Record<string, unknown>> = {
  columns: Column<T>[];
  data: T[];
  keyField: keyof T;
  /** Optional status key for StatusBadge in that column */
  statusKey?: keyof T;
  pageSize?: number;
  onView?: (row: T) => void;
};

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  keyField,
  statusKey,
  pageSize = 10,
  onView,
}: DataTableProps<T>) {
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<keyof T | string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const sorted = [...data].sort((a, b) => {
    if (!sortKey) return 0;
    const ak = a[sortKey as keyof T];
    const bk = b[sortKey as keyof T];
    if (ak == null && bk == null) return 0;
    if (ak == null) return sortDir === "asc" ? 1 : -1;
    if (bk == null) return sortDir === "asc" ? -1 : 1;
    const cmp = String(ak).localeCompare(String(bk), undefined, { numeric: true });
    return sortDir === "asc" ? cmp : -cmp;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const start = page * pageSize;
  const rows = sorted.slice(start, start + pageSize);

  const toggleSort = (key: keyof T | string) => {
    const col = columns.find((c) => c.key === key);
    if (!col?.sortable) return;
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const toggleSelectAll = () => {
    if (selected.size === rows.length) setSelected(new Set());
    else setSelected(new Set(rows.map((r) => String(r[keyField]))));
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
          <tr>
            <th className="w-10 px-3 py-2">
              <input
                type="checkbox"
                checked={rows.length > 0 && selected.size === rows.length}
                onChange={toggleSelectAll}
                className="rounded border-border"
              />
            </th>
            {columns.map((col) => (
              <th
                key={String(col.key)}
                className="px-3 py-2 font-medium"
              >
                {col.sortable !== false ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(col.key)}
                    className="inline-flex items-center gap-1 hover:text-[var(--color-sidebar)]"
                  >
                    {col.label}
                    {sortKey === col.key && (
                      <span>{sortDir === "asc" ? "↑" : "↓"}</span>
                    )}
                  </button>
                ) : (
                  col.label
                )}
              </th>
            ))}
            {onView && (
              <th className="px-3 py-2 text-right font-medium">Actions</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {rows.map((row, idx) => {
            const id = String(row[keyField]);
            return (
              <tr
                key={id}
                className={
                  idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"
                }
              >
                <td className="w-10 px-3 py-2">
                  <input
                    type="checkbox"
                    checked={selected.has(id)}
                    onChange={() => toggleSelect(id)}
                    className="rounded border-border"
                  />
                </td>
                {columns.map((col) => (
                  <td key={String(col.key)} className="px-3 py-2 text-sm">
                    {col.render ? (
                      col.render(row)
                    ) : statusKey && col.key === statusKey ? (
                      <StatusBadge status={String(row[statusKey])} />
                    ) : (
                      String(row[col.key as keyof T] ?? "")
                    )}
                  </td>
                ))}
                {onView && (
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => onView(row)}
                      className="rounded-input border border-border bg-background px-3 py-1.5 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
                    >
                      View
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs text-muted">
          <span>
            {start + 1}–{Math.min(start + pageSize, sorted.length)} of{" "}
            {sorted.length}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-input border border-border px-2 py-1 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-input border border-border px-2 py-1 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
