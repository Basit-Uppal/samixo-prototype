"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { MOCK_ALTERNATIVES, type AlternativeInvestment } from "@/mock/mockInvestments";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { Modal } from "@/components/Modal";
import { ConfirmModal } from "@/components/ConfirmModal";
import { FamilyEmptyState } from "@/components/FamilyEmptyState";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

const TYPE_OPTIONS = [
  { value: "", label: "All" },
  { value: "Private Equity", label: "Private Equity" },
  { value: "Real Estate", label: "Real Estate" },
  { value: "Hedge Fund", label: "Hedge Fund" },
  { value: "Infrastructure", label: "Infrastructure" },
  { value: "Co-Investment", label: "Co-Investment" },
  { value: "Other", label: "Other" },
];
const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "Active", label: "Active" },
  { value: "Harvesting", label: "Harvesting" },
  { value: "Realized", label: "Realized" },
];

export default function AlternativesPage() {
  const { show: showToast } = useToast();
  const [alts, setAlts] = useState<AlternativeInvestment[]>(() => deepClone(MOCK_ALTERNATIVES));
  const [detailAlt, setDetailAlt] = useState<AlternativeInvestment | null>(null);
  const [capCallReview, setCapCallReview] = useState<AlternativeInvestment | null>(null);
  const [approveCapCall, setApproveCapCall] = useState<AlternativeInvestment | null>(null);

  const filterConfig = useMemo(
    () => ({
      search: { type: "search" as const, fields: ["name", "manager"], searchType: "fuzzy" as const },
      type: { field: "type", type: "exact" as const },
      status: { field: "status", type: "exact" as const },
      entityId: { field: "entityId", type: "exact" as const },
    }),
    []
  );
  const entityOpts = useMemo(() => {
    const map = new Map<string, string>();
    alts.forEach((a) => map.set(a.entityId, a.entityName ?? a.entityId));
    return [{ value: "", label: "All" }, ...Array.from(map.entries()).map(([id, name]) => ({ value: id, label: name }))];
  }, [alts]);
  const table = useTableState<AlternativeInvestment & Record<string, unknown>>(
    alts as (AlternativeInvestment & Record<string, unknown>)[],
    filterConfig,
    { initialSortKey: "name", initialSortDir: "asc", initialPageSize: 10, urlKeyPrefix: "alts" }
  );

  const totals = useMemo(() => {
    const committed = alts.reduce((s, a) => s + a.commitment, 0);
    const funded = alts.reduce((s, a) => s + a.funded, 0);
    const unfunded = alts.reduce((s, a) => s + a.unfunded, 0);
    const nav = alts.reduce((s, a) => s + a.nav, 0);
    const totalCost = alts.reduce((s, a) => s + a.funded, 0);
    const blendedMoic = totalCost > 0 ? nav / totalCost : 0;
    const blendedIrr = 16.4;
    return { committed, funded, unfunded, nav, blendedMoic, blendedIrr };
  }, [alts]);

  const filterBarFilters = useMemo(
    () => [
      { key: "type", label: "Type", value: String(table.filters.type ?? ""), options: TYPE_OPTIONS, placeholder: "Type" },
      { key: "status", label: "Status", value: String(table.filters.status ?? ""), options: STATUS_OPTIONS, placeholder: "Status" },
      { key: "entityId", label: "Entity", value: String(table.filters.entityId ?? ""), options: entityOpts, placeholder: "Entity" },
    ],
    [table.filters.type, table.filters.status, table.filters.entityId, entityOpts]
  );

  const handleApproveCapCall = () => {
    if (!approveCapCall) return;
    setApproveCapCall(null);
    setCapCallReview(null);
    showToast("success", "Capital call approved and wire scheduled.");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Alternative Investments</h1>
          <p className="mt-1 text-sm text-muted">Private equity, real estate, hedge funds, and co-investments</p>
        </div>
        <button type="button" className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">+ Add Investment</button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-6">
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Total Committed</p>
          <p className="font-mono text-lg font-semibold">{formatCAD(totals.committed)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Total Funded</p>
          <p className="font-mono text-lg font-semibold">{formatCAD(totals.funded)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Total Unfunded</p>
          <p className="font-mono text-lg font-semibold">{formatCAD(totals.unfunded)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Portfolio NAV</p>
          <p className="font-mono text-lg font-semibold">{formatCAD(totals.nav)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Blended MOIC</p>
          <p className="font-mono text-lg font-semibold">{totals.blendedMoic.toFixed(2)}x</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Blended IRR</p>
          <p className="font-mono text-lg font-semibold">{totals.blendedIrr}%</p>
        </div>
      </div>

      <div className="mt-6">
        <FilterBar searchPlaceholder="Search fund name, manager..." searchValue={String(table.filters.search ?? "")} onSearchChange={(v) => table.setFilter("search", v)} filters={filterBarFilters} onFilterChange={(k, v) => table.setFilter(k, v)} activeFilterCount={table.activeFilterCount} onClearAll={() => table.clearAllFilters()} resultsLabel={table.filteredCount === 0 ? "No investments." : `Showing ${table.filteredCount} investment(s).`} />
      </div>

      {table.filteredCount === 0 ? (
        <FamilyEmptyState variant="alternatives" ctaLabel="+ Add Investment" onCtaClick={() => {}} />
      ) : (
      <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="w-12 px-2 py-3" />
                <th className="px-4 py-3 font-medium">Fund Name</th>
                <th className="px-4 py-3 font-medium">Manager</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Entity</th>
                <th className="px-4 py-3 font-medium">Vintage</th>
                <th className="px-4 py-3 text-right font-medium">Commitment</th>
                <th className="px-4 py-3 text-right font-medium">Funded</th>
                <th className="px-4 py-3 text-right font-medium">NAV</th>
                <th className="px-4 py-3 text-right font-medium">MOIC</th>
                <th className="px-4 py-3 text-right font-medium">IRR</th>
                <th className="px-4 py-3 font-medium">Cap Call</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {table.rows.map((row) => (
                <tr key={row.id} className="bg-surface">
                  <td className="w-12 px-2 py-3"><input type="checkbox" className="rounded border-border" /></td>
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{row.name}</td>
                  <td className="px-4 py-3 text-muted">{row.manager}</td>
                  <td className="px-4 py-3 text-muted">{row.type}</td>
                  <td className="px-4 py-3 text-muted">{row.entityName ?? row.entityId}</td>
                  <td className="px-4 py-3 font-mono text-muted">{row.vintage}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(row.commitment)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(row.funded)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(row.nav)}</td>
                  <td className={`px-4 py-3 text-right font-mono ${row.moic >= 1 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>{row.moic.toFixed(2)}x</td>
                  <td className={`px-4 py-3 text-right font-mono ${row.irr >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>{row.irr}%</td>
                  <td className="px-4 py-3">
                    {row.nextCapitalCall ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">{formatCAD(row.nextCapitalCall.amount)} · {row.nextCapitalCall.date}</span> : "—"}
                  </td>
                  <td className="px-4 py-3"><span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{row.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => setDetailAlt(row)} className="text-primary hover:underline">View Details</button>
                    {row.nextCapitalCall && <button type="button" onClick={() => setCapCallReview(row)} className="ml-2 text-primary hover:underline">Review Cap Call</button>}
                    <span className="mx-1 text-muted">|</span>
                    <button type="button" className="text-muted hover:underline">Upload Statement</button>
                    <button type="button" className="ml-1 text-muted hover:underline">Record Distribution</button>
                    <button type="button" className="ml-1 text-muted hover:underline">Archive</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {table.filteredCount > 0 && <Pagination page={table.page} totalPages={table.totalPages} pageSize={table.pageSize} totalCount={table.filteredCount} onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />}
      </div>
      )}

      <SlideOverPanel open={!!detailAlt} onClose={() => setDetailAlt(null)} title={detailAlt?.name ?? "Fund Details"} width="default">
        {detailAlt && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-background p-3 text-sm">
              <p><span className="text-muted">Manager:</span> {detailAlt.manager}</p>
              <p><span className="text-muted">Type:</span> {detailAlt.type}</p>
              <p><span className="text-muted">Vintage:</span> {detailAlt.vintage}</p>
              <p><span className="text-muted">Commitment:</span> {formatCAD(detailAlt.commitment)} · Funded: {formatCAD(detailAlt.funded)}</p>
              <p><span className="text-muted">NAV:</span> {formatCAD(detailAlt.nav)} · MOIC: {detailAlt.moic}x · IRR: {detailAlt.irr}%</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-muted">Cash flow (mock)</h3>
              <p className="mt-1 text-xs text-muted">Contributions, distributions, NAV history table would appear here.</p>
            </div>
            {detailAlt.latestDocument && <p className="text-sm text-muted">Latest document: {detailAlt.latestDocument}</p>}
            <div>
              <h3 className="text-sm font-semibold text-muted">Performance</h3>
              <p className="mt-1 text-xs text-muted">Chart: contributions vs NAV over time (placeholder).</p>
            </div>
          </div>
        )}
      </SlideOverPanel>

      <Modal open={!!capCallReview} onClose={() => setCapCallReview(null)} title={capCallReview ? `Capital Call — ${capCallReview.name}` : ""} size="lg">
        {capCallReview?.nextCapitalCall && (
          <div className="space-y-4">
            <p className="text-sm">Amount: {formatCAD(capCallReview.nextCapitalCall.amount)}</p>
            <p className="text-sm">Due: {capCallReview.nextCapitalCall.date}</p>
            <p className="text-sm">From: {capCallReview.entityName ?? capCallReview.entityId} RBC Account ***4821</p>
            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button type="button" onClick={() => setCapCallReview(null)} className="rounded border border-border px-4 py-2 text-sm text-muted">Decline</button>
              <button type="button" onClick={() => { setApproveCapCall(capCallReview); setCapCallReview(null); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Approve & Schedule Wire</button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal isOpen={!!approveCapCall} onClose={() => setApproveCapCall(null)} onConfirm={handleApproveCapCall} title="Confirm capital call" message={approveCapCall ? `Approve and schedule wire for ${formatCAD(approveCapCall.nextCapitalCall!.amount)} to ${approveCapCall.name}?` : ""} confirmLabel="Approve & Schedule Wire" confirmStyle="primary" />
    </div>
  );
}
