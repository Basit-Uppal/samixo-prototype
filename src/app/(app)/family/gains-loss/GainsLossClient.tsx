"use client";

import { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  MOCK_CAPITAL_GAINS,
  MOCK_REALIZED_GAINS,
  MOCK_GAINS_BY_MONTH,
  MOCK_TAX_LOTS,
} from "@/mock/mockTaxData";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { SlideOverPanel } from "@/components/SlideOverPanel";

function formatCAD(n: number): string {
  return `$${Math.abs(n).toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

const chartData = MOCK_GAINS_BY_MONTH.map((m) => ({
  month: m.month,
  gains: m.gains,
  losses: -Math.abs(m.losses),
}));

export default function GainsLossClient() {
  const [projectionOpen, setProjectionOpen] = useState(false);
  const filterConfig = useMemo(
    () => ({
      search: { type: "search" as const, fields: ["security", "entity"], searchType: "fuzzy" as const },
    }),
    []
  );
  const table = useTableState<typeof MOCK_REALIZED_GAINS[0] & Record<string, unknown>>(
    MOCK_REALIZED_GAINS as (typeof MOCK_REALIZED_GAINS[0] & Record<string, unknown>)[],
    filterConfig,
    { initialSortKey: "date", initialSortDir: "desc", initialPageSize: 10, urlKeyPrefix: "gains" }
  );
  const filterBarFilters = useMemo(() => [], []);

  const netRealized =
    MOCK_CAPITAL_GAINS.ytdRealized.longTerm.gains -
    MOCK_CAPITAL_GAINS.ytdRealized.longTerm.losses +
    MOCK_CAPITAL_GAINS.ytdRealized.shortTerm.gains -
    MOCK_CAPITAL_GAINS.ytdRealized.shortTerm.losses;

  const topUnrealized = useMemo(
    () =>
      MOCK_TAX_LOTS.filter((l) => l.unrealizedGain > 0)
        .sort((a, b) => b.unrealizedGain - a.unrealizedGain)
        .slice(0, 10),
    []
  );

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
          Capital Gains & Loss
        </h1>
        <p className="mt-1 text-sm text-muted">YTD 2026 realized and unrealized positions</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Realized Gains (LT)</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-success)]">
            {formatCAD(MOCK_CAPITAL_GAINS.ytdRealized.longTerm.gains)}
          </p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Realized Losses (LT)</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-danger)]">
            ({formatCAD(MOCK_CAPITAL_GAINS.ytdRealized.longTerm.losses)})
          </p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Short-Term Gains</p>
          <p className="font-mono text-xl font-semibold text-amber-600">
            {formatCAD(MOCK_CAPITAL_GAINS.ytdRealized.shortTerm.gains)}
          </p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Net Realized 2026</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-success)]">
            {formatCAD(netRealized)}
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
          Gains / Loss by Month
        </h2>
        <div className="mt-4 h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E0DB" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${v >= 0 ? "" : "-"}$${Math.abs(v) / 1000}K`} />
              <Tooltip
                formatter={(value: number | undefined) => [value != null ? (value >= 0 ? formatCAD(value) : `(${formatCAD(-value)})`) : "", (value ?? 0) >= 0 ? "Gains" : "Losses"]}
                labelFormatter={(l) => l}
              />
              <Legend />
              <Bar dataKey="gains" name="Gains" fill="var(--color-success)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="losses" name="Losses" fill="var(--color-danger)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Realized Gains</h2>
        <FilterBar
          searchPlaceholder="Search security, entity..."
          searchValue={String(table.filters.search ?? "")}
          onSearchChange={(v) => table.setFilter("search", v)}
          filters={filterBarFilters}
          onFilterChange={() => {}}
          activeFilterCount={table.activeFilterCount}
          onClearAll={() => table.clearAllFilters()}
          resultsLabel={table.filteredCount === 0 ? "No results." : `Showing ${table.filteredCount} transaction(s).`}
        />
        <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Security</th>
                <th className="px-4 py-3 font-medium">Entity</th>
                <th className="px-4 py-3 text-right font-medium">Shares</th>
                <th className="px-4 py-3 text-right font-medium">ACB</th>
                <th className="px-4 py-3 text-right font-medium">Proceeds</th>
                <th className="px-4 py-3 text-right font-medium">Gain/Loss</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 text-right font-medium">Est. Tax</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {table.rows.map((row) => (
                <tr key={row.id} className="bg-surface">
                  <td className="px-4 py-3 text-muted">{row.date}</td>
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{row.security}</td>
                  <td className="px-4 py-3 text-muted">{row.entity}</td>
                  <td className="px-4 py-3 text-right font-mono">{row.shares}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(row.acb)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(row.proceeds)}</td>
                  <td className={`px-4 py-3 text-right font-mono ${row.gainLoss >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>
                    {row.gainLoss >= 0 ? formatCAD(row.gainLoss) : `(${formatCAD(-row.gainLoss)})`}
                  </td>
                  <td className="px-4 py-3 text-muted">{row.type}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(row.estTax)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${row.status === "Reported" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>{row.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {table.filteredCount > 0 && (
            <Pagination
              page={table.page}
              totalPages={table.totalPages}
              pageSize={table.pageSize}
              totalCount={table.filteredCount}
              onPageChange={table.setPage}
              onPageSizeChange={table.setPageSize}
            />
          )}
        </div>
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Unrealized Positions (top 10 by gain)</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted">
                <th className="px-2 py-2 font-medium">Security</th>
                <th className="px-2 py-2 font-medium">Entity</th>
                <th className="px-2 py-2 text-right font-medium">Unrealized Gain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {topUnrealized.map((l) => (
                <tr key={l.id}>
                  <td className="px-2 py-2 font-medium text-[var(--color-sidebar)]">{l.security}</td>
                  <td className="px-2 py-2 text-muted">{l.entityName}</td>
                  <td className="px-2 py-2 text-right font-mono text-[var(--color-success)]">{formatCAD(l.unrealizedGain)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4">
          <a href="/family/tax-lots" className="text-sm font-medium text-primary hover:underline">Full list in Tax Lot Manager →</a>
        </p>
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Projected Year-End Tax</h2>
        <p className="mt-2 text-sm text-muted">If no further transactions:</p>
        <p className="mt-1 font-mono text-lg">Projected FY2026 taxable gains: {formatCAD(netRealized)}</p>
        <p className="mt-1 font-mono text-lg">Estimated total tax: {formatCAD(MOCK_CAPITAL_GAINS.estimatedTaxLiability.total)}</p>
        <p className="mt-2 text-sm text-muted">Federal {formatCAD(MOCK_CAPITAL_GAINS.estimatedTaxLiability.federal)} | Provincial {formatCAD(MOCK_CAPITAL_GAINS.estimatedTaxLiability.provincial)}</p>
        <button type="button" onClick={() => setProjectionOpen(true)} className="mt-4 text-sm font-medium text-primary hover:underline">Adjust Projections</button>
      </div>

      <SlideOverPanel open={projectionOpen} onClose={() => setProjectionOpen(false)} title="Adjust Projections" width="narrow">
        <p className="text-sm text-muted">Edit assumptions for projected year-end tax (simulated).</p>
        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-muted">Additional realized gains (est.)</label>
            <input type="number" defaultValue={0} className="mt-1 w-full rounded-input border border-border px-3 py-2 font-mono text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">Combined federal + provincial rate %</label>
            <input type="number" step={0.1} defaultValue={31.2} className="mt-1 w-full rounded-input border border-border px-3 py-2 font-mono text-sm" />
          </div>
        </div>
        <div className="mt-6 flex gap-2 border-t border-border pt-4">
          <button type="button" onClick={() => setProjectionOpen(false)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
          <button type="button" onClick={() => setProjectionOpen(false)} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Save</button>
        </div>
      </SlideOverPanel>
    </div>
  );
}
