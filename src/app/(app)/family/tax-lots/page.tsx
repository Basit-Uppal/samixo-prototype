"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { MOCK_TAX_LOTS, type TaxLot } from "@/mock/mockTaxData";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

const ENTITY_OPTIONS = [
  { value: "", label: "All" },
  ...Array.from(new Set(MOCK_TAX_LOTS.map((l) => l.entityName))).map((n) => ({ value: n, label: n })),
];
const ASSET_CLASS_OPTIONS = [
  { value: "", label: "All" },
  { value: "Canadian Equities", label: "Canadian Equities" },
  { value: "US Equities", label: "US Equities" },
  { value: "Fixed Income", label: "Fixed Income" },
  { value: "Private Equity", label: "Private Equity" },
  { value: "ETF", label: "ETF" },
  { value: "Other", label: "Other" },
];
const LOT_STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "Open", label: "Open" },
  { value: "Partially Disposed", label: "Partially Disposed" },
  { value: "Closed", label: "Closed" },
];
const HARVEST_OPTIONS = [
  { value: "", label: "All" },
  { value: "true", label: "Flagged for Harvest" },
  { value: "false", label: "Not Flagged" },
];

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export default function TaxLotManagerPage() {
  const { show: showToast } = useToast();
  const [lots, setLots] = useState<TaxLot[]>(() => deepClone(MOCK_TAX_LOTS));
  const [dispositionLot, setDispositionLot] = useState<TaxLot | null>(null);
  const [dispositionShares, setDispositionShares] = useState("");
  const [dispositionDate, setDispositionDate] = useState("");
  const [dispositionProceeds, setDispositionProceeds] = useState("");

  const filterConfig = useMemo(
    () => ({
      search: { type: "search" as const, fields: ["security", "ticker"], searchType: "fuzzy" as const },
      entityName: { field: "entityName", type: "exact" as const },
      assetClass: { field: "assetClass", type: "exact" as const },
      taxLotStatus: { field: "taxLotStatus", type: "exact" as const },
      harvestFlag: { field: "harvestFlag", type: "exact" as const, predicate: (row: TaxLot & Record<string, unknown>, value: unknown) => {
        if (!value) return true;
        return value === "true" ? row.harvestFlag === true : row.harvestFlag === false;
      } },
    }),
    []
  );

  const table = useTableState<TaxLot & Record<string, unknown>>(
    lots as (TaxLot & Record<string, unknown>)[],
    filterConfig,
    { initialSortKey: "acquisitionDate", initialSortDir: "asc", initialPageSize: 10, urlKeyPrefix: "tax-lots" }
  );

  const harvestFlagged = useMemo(() => lots.filter((l) => l.harvestFlag), [lots]);
  const harvestThree = harvestFlagged.slice(0, 3);

  const filterBarFilters = useMemo(
    () => [
      { key: "entityName", label: "Entity", value: String(table.filters.entityName ?? ""), options: ENTITY_OPTIONS, placeholder: "Entity" },
      { key: "assetClass", label: "Asset Class", value: String(table.filters.assetClass ?? ""), options: ASSET_CLASS_OPTIONS, placeholder: "Asset Class" },
      { key: "taxLotStatus", label: "Lot Status", value: String(table.filters.taxLotStatus ?? ""), options: LOT_STATUS_OPTIONS, placeholder: "Status" },
      { key: "harvestFlag", label: "Harvest", value: String(table.filters.harvestFlag ?? ""), options: HARVEST_OPTIONS, placeholder: "Harvest" },
    ],
    [table.filters]
  );

  const headerCheckRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (headerCheckRef.current) headerCheckRef.current.indeterminate = table.isPartialSelected;
  }, [table.isPartialSelected]);

  const handleRecordDisposition = () => {
    if (!dispositionLot) return;
    const shares = Number(dispositionShares) || 0;
    const proceeds = Number(dispositionProceeds) || 0;
    if (shares <= 0 || shares > dispositionLot.shares) return;
    setLots((prev) =>
      prev.map((l) =>
        l.id === dispositionLot.id
          ? { ...l, shares: l.shares - shares, taxLotStatus: l.shares - shares === 0 ? "Closed" : "Partially Disposed" }
          : l
      )
    );
    showToast("success", "Disposition recorded. Capital gain/loss updated.");
    setDispositionLot(null);
    setDispositionShares("");
    setDispositionDate("");
    setDispositionProceeds("");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Tax Lot Manager</h1>
        <p className="mt-1 text-sm text-muted">Cost basis and holding period tracking — {lots.length} open positions</p>
      </div>

      {harvestThree.length > 0 && (
        <div className="mt-6 rounded-card border border-amber-200 bg-amber-50/50 p-4 shadow-card">
          <p className="font-medium text-amber-900">⚠ {harvestFlagged.length} positions are near their loss threshold and may qualify for tax-loss harvesting.</p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {harvestThree.map((lot) => (
              <div key={lot.id} className="rounded-lg border border-amber-200 bg-white p-3">
                <p className="font-medium text-[var(--color-sidebar)]">{lot.security}</p>
                <p className="font-mono text-sm text-[var(--color-danger)]">Current loss: {formatCAD(Math.abs(lot.unrealizedGain))}</p>
                <p className="text-xs text-muted">Potential tax saving estimate: ~{formatCAD(Math.round(Math.abs(lot.unrealizedGain) * 0.25))}</p>
                <button type="button" className="mt-2 rounded border border-amber-600 bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">Flag for Review</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6">
        <FilterBar
          searchPlaceholder="Search security, ticker..."
          searchValue={String(table.filters.search ?? "")}
          onSearchChange={(v) => table.setFilter("search", v)}
          filters={filterBarFilters}
          onFilterChange={(k, v) => table.setFilter(k, v)}
          activeFilterCount={table.activeFilterCount}
          onClearAll={() => table.clearAllFilters()}
          resultsLabel={table.filteredCount === 0 ? "No lots match." : `Showing ${table.filteredCount} position(s).`}
        />
      </div>

      <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="w-12 px-2 py-3"><input ref={headerCheckRef} type="checkbox" checked={table.isAllSelected} onChange={() => table.toggleSelectAll()} className="rounded border-border" /></th>
                <th className="px-4 py-3 font-medium">Security</th>
                <th className="px-4 py-3 font-medium">Ticker</th>
                <th className="px-4 py-3 font-medium">Entity</th>
                <th className="px-4 py-3 font-medium">Acq. Date</th>
                <th className="px-4 py-3 text-right font-medium">Shares</th>
                <th className="px-4 py-3 text-right font-medium">ACB/Cost</th>
                <th className="px-4 py-3 text-right font-medium">Current FMV</th>
                <th className="px-4 py-3 text-right font-medium">Unrealized G/L</th>
                <th className="px-4 py-3 text-right font-medium">Return %</th>
                <th className="px-4 py-3 font-medium">Holding Period</th>
                <th className="px-4 py-3 font-medium">Harvest</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {table.filteredCount === 0 ? (
                <tr><td colSpan={14} className="px-4 py-12 text-center text-muted">No positions match your filters.</td></tr>
              ) : (
                table.rows.map((row, idx) => (
                  <tr key={row.id} className={idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"}>
                    <td className="w-12 px-2 py-3"><input type="checkbox" checked={table.isSelected(row.id)} onChange={() => table.toggleSelect(row.id)} className="rounded border-border" /></td>
                    <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{row.security}</td>
                    <td className="px-4 py-3 font-mono text-muted">{row.ticker}</td>
                    <td className="px-4 py-3 text-muted">{row.entityName}</td>
                    <td className="px-4 py-3 text-muted">{row.acquisitionDate}</td>
                    <td className="px-4 py-3 text-right font-mono">{row.shares}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCAD(row.totalCostACB)}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCAD(row.currentFMV)}</td>
                    <td className={`px-4 py-3 text-right font-mono ${row.unrealizedGain >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>{formatCAD(row.unrealizedGain)}</td>
                    <td className={`px-4 py-3 text-right font-mono ${row.unrealizedGainPct >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>{row.unrealizedGainPct >= 0 ? "+" : ""}{row.unrealizedGainPct.toFixed(1)}%</td>
                    <td className="px-4 py-3 text-muted">{row.holdingPeriod}</td>
                    <td className="px-4 py-3">{row.harvestFlag ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">⚠ Flag</span> : "—"}</td>
                    <td className="px-4 py-3"><span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{row.taxLotStatus}</span></td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" className="text-xs text-primary hover:underline">View History</button>
                      <button type="button" onClick={() => { setDispositionLot(row); setDispositionShares(String(row.shares)); setDispositionDate(new Date().toISOString().slice(0, 10)); setDispositionProceeds(String(row.currentPrice)); }} className="ml-1 text-xs text-primary hover:underline">Record Disposition</button>
                      <button type="button" className="ml-1 text-xs text-muted hover:underline">Flag for Harvest</button>
                      <button type="button" className="ml-1 text-xs text-muted hover:underline">Export Lot</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {table.filteredCount > 0 && <Pagination page={table.page} totalPages={table.totalPages} pageSize={table.pageSize} totalCount={table.filteredCount} onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />}
      </div>

      <SlideOverPanel open={!!dispositionLot} onClose={() => setDispositionLot(null)} title="Record Disposition" width="narrow">
        {dispositionLot && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-background p-3 text-sm">
              <p className="font-medium text-[var(--color-sidebar)]">{dispositionLot.security}</p>
              <p className="text-muted">Shares: {dispositionLot.shares} · ACB: {formatCAD(dispositionLot.totalCostACB)} · FMV: {formatCAD(dispositionLot.currentFMV)}</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">Disposition type</label>
              <select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm">
                <option>Full Sale</option>
                <option>Partial Sale</option>
                <option>Gift</option>
                <option>Transfer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">Shares Disposed (max {dispositionLot.shares})</label>
              <input type="number" min={1} max={dispositionLot.shares} value={dispositionShares} onChange={(e) => setDispositionShares(e.target.value)} className="mt-1 w-full rounded-input border border-border px-3 py-2 font-mono text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">Disposition Date</label>
              <input type="date" value={dispositionDate} onChange={(e) => setDispositionDate(e.target.value)} className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">Proceeds per Share</label>
              <input type="number" step={0.01} value={dispositionProceeds} onChange={(e) => setDispositionProceeds(e.target.value)} className="mt-1 w-full rounded-input border border-border px-3 py-2 font-mono text-sm" />
            </div>
            {dispositionShares && dispositionProceeds && (
              <p className="text-sm text-muted">
                Total Proceeds: {formatCAD(Number(dispositionShares) * Number(dispositionProceeds))} · Gain/Loss: {formatCAD(Number(dispositionShares) * Number(dispositionProceeds) - (dispositionLot.totalCostACB / dispositionLot.shares) * Number(dispositionShares))}
              </p>
            )}
            <div className="flex gap-2 border-t border-border pt-4">
              <button type="button" onClick={() => setDispositionLot(null)} className="rounded border border-border px-4 py-2 text-sm text-muted hover:bg-[var(--color-background)]">Cancel</button>
              <button type="button" onClick={handleRecordDisposition} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">Record Disposition</button>
            </div>
          </div>
        )}
      </SlideOverPanel>
    </div>
  );
}
