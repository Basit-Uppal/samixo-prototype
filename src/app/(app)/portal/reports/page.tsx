"use client";

const MOCK_REPORTS = [
  { id: "r1", title: "Q3 2024 Trial Balance", period: "Quarter ending Sep 30, 2024" },
  { id: "r2", title: "October 2024 Bank Reconciliation Summary", period: "Month ending Oct 31, 2024" },
  { id: "r3", title: "Year-to-Date P&L Summary", period: "Jan – Oct 2024" },
];

export default function PortalReportsPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
        Reports
      </h1>
      <p className="mt-1 text-sm text-muted">
        Reports shared with you. View only.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MOCK_REPORTS.map((r) => (
          <div key={r.id} className="rounded-card border border-border bg-surface p-5 shadow-card">
            <h3 className="font-medium text-[var(--color-sidebar)]">{r.title}</h3>
            <p className="mt-1 text-sm text-muted">{r.period}</p>
            <button
              type="button"
              className="mt-4 rounded-input border border-border bg-background px-3 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
            >
              View Report
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
