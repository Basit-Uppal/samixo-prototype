"use client";

type PaginationProps = {
  page: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

const PAGE_SIZES = [10, 25, 50, 100];

export function Pagination({
  page,
  totalPages,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const start = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalCount);

  const pageNumbers: (number | "ellipsis")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
  } else {
    pageNumbers.push(1);
    if (page > 3) pageNumbers.push("ellipsis");
    const low = Math.max(2, page - 1);
    const high = Math.min(totalPages - 1, page + 1);
    for (let i = low; i <= high; i++) {
      if (!pageNumbers.includes(i)) pageNumbers.push(i);
    }
    if (page < totalPages - 2) pageNumbers.push("ellipsis");
    if (totalPages > 1) pageNumbers.push(totalPages);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-[var(--color-background)] px-4 py-3">
      <div className="flex items-center gap-2 text-sm text-muted">
        <span>Rows per page:</span>
        <select
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          className="rounded-input border border-border bg-surface px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {PAGE_SIZES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="rounded-input border border-border bg-surface px-2 py-1 text-sm disabled:opacity-50 hover:bg-[var(--color-background)]"
        >
          ←
        </button>
        {pageNumbers.map((n, i) =>
          n === "ellipsis" ? (
            <span key={`e-${i}`} className="px-1 text-muted">
              …
            </span>
          ) : (
            <button
              key={n}
              type="button"
              onClick={() => onPageChange(n)}
              className={`min-w-[32px] rounded-input border px-2 py-1 text-sm ${
                page === n
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-surface hover:bg-[var(--color-background)]"
              }`}
            >
              {n}
            </button>
          )
        )}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="rounded-input border border-border bg-surface px-2 py-1 text-sm disabled:opacity-50 hover:bg-[var(--color-background)]"
        >
          →
        </button>
      </div>
      <div className="text-sm text-muted">
        {totalCount === 0 ? "0" : `${start}-${end}`} of {totalCount}
      </div>
    </div>
  );
}
