"use client";

import { useState, useMemo } from "react";
import {
  MOCK_INTERCOMPANY_TRANSACTIONS,
  type IntercompanyTransaction,
} from "@/mock/mockIntercompany";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function getFromEntity(t: IntercompanyTransaction): string {
  return t.lender?.entityName ?? t.from?.entityName ?? "—";
}
function getToEntity(t: IntercompanyTransaction): string {
  return t.borrower?.entityName ?? t.to?.entityName ?? "—";
}
function getAmount(t: IntercompanyTransaction): number {
  return t.principal ?? t.amount ?? t.balance ?? 0;
}

const TYPE_OPTIONS = [
  { value: "", label: "All" },
  { value: "Loan", label: "Loan" },
  { value: "Capital Contribution", label: "Capital Contribution" },
  { value: "Dividend", label: "Dividend" },
  { value: "Management Fee", label: "Management Fee" },
  { value: "Cost Sharing", label: "Cost Sharing" },
  { value: "Return of Capital", label: "Return of Capital" },
  { value: "Intercompany Payable", label: "Intercompany Payable" },
];
const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "Active", label: "Active" },
  { value: "Settled", label: "Settled" },
  { value: "Overdue", label: "Overdue" },
];
const ELIMINATION_OPTIONS = [
  { value: "", label: "All" },
  { value: "Pending Elimination", label: "Pending" },
  { value: "Eliminated", label: "Eliminated" },
  { value: "N/A", label: "N/A" },
];

const ENTITIES = ["Hartwell Holdings Inc.", "Hartwell Family Trust", "RH Real Estate LP", "RH US Holdings LLC", "Hartwell Foundation", "Hartwell 2024 Trust"];

export default function IntercompanyPage() {
  const { show: showToast } = useToast();
  const [txns, setTxns] = useState<IntercompanyTransaction[]>(() => deepClone(MOCK_INTERCOMPANY_TRANSACTIONS));
  const [viewTxn, setViewTxn] = useState<IntercompanyTransaction | null>(null);
  const [recordOpen, setRecordOpen] = useState(false);
  const [eliminateTxn, setEliminateTxn] = useState<IntercompanyTransaction | null>(null);

  const filterConfig = useMemo(
    () => ({
      type: { field: "type", type: "exact" as const },
      status: { field: "status", type: "exact" as const },
      eliminationStatus: { field: "eliminationStatus", type: "exact" as const },
      fromOrToEntity: {
        field: "id",
        type: "exact" as const,
        predicate: (row: IntercompanyTransaction & Record<string, unknown>, value: unknown) => {
          if (!value || typeof value !== "string") return true;
          const r = row as IntercompanyTransaction;
          const fromId = r.lender?.entityId ?? r.from?.entityId;
          const toId = r.borrower?.entityId ?? r.to?.entityId;
          const fromName = r.lender?.entityName ?? r.from?.entityName;
          const toName = r.borrower?.entityName ?? r.to?.entityName;
          return fromId === value || toId === value || fromName === value || toName === value;
        },
      },
    }),
    []
  );

  const entityOpts = useMemo(() => [{ value: "", label: "All" }, ...ENTITIES.map((n) => ({ value: n, label: n }))], []);

  const table = useTableState<IntercompanyTransaction & Record<string, unknown>>(
    txns as (IntercompanyTransaction & Record<string, unknown>)[],
    filterConfig,
    { initialSortKey: "date", initialSortDir: "desc", initialPageSize: 10, urlKeyPrefix: "intercompany" }
  );

  const filterBarFilters = useMemo(
    () => [
      { key: "type", label: "Type", value: String(table.filters.type ?? ""), options: TYPE_OPTIONS, placeholder: "Type" },
      { key: "status", label: "Status", value: String(table.filters.status ?? ""), options: STATUS_OPTIONS, placeholder: "Status" },
      { key: "eliminationStatus", label: "Elimination", value: String(table.filters.eliminationStatus ?? ""), options: ELIMINATION_OPTIONS, placeholder: "Elimination" },
      { key: "fromOrToEntity", label: "From/To Entity", value: String(table.filters.fromOrToEntity ?? ""), options: entityOpts, placeholder: "Entity" },
    ],
    [table.filters.type, table.filters.status, table.filters.eliminationStatus, table.filters.fromOrToEntity, entityOpts]
  );

  const totalLoans = useMemo(() => txns.filter((t) => t.type === "Loan" && t.status === "Active").reduce((s, t) => s + (t.balance ?? 0), 0), [txns]);
  const pendingElim = useMemo(() => txns.filter((t) => t.eliminationStatus === "Pending Elimination").length, [txns]);

  const handleMarkEliminated = () => {
    if (!eliminateTxn) return;
    setTxns((prev) => prev.map((t) => (t.id === eliminateTxn.id ? { ...t, eliminationStatus: "Eliminated" as const } : t)));
    setEliminateTxn(null);
    showToast("success", "Balance marked as eliminated in consolidation.");
  };

  // Simple SVG map: 4 nodes with arrows (sample)
  const mapNodes = [
    { id: "ent_001", name: "Hartwell Holdings", x: 80, y: 80 },
    { id: "ent_002", name: "Hartwell Family Trust", x: 280, y: 60 },
    { id: "ent_003", name: "RH Real Estate LP", x: 280, y: 140 },
    { id: "ent_004", name: "RH US LLC", x: 480, y: 100 },
  ];
  const mapEdges = [
    { from: "ent_001", to: "ent_002", label: "Loan $2M", color: "#1D4ED8" },
    { from: "ent_001", to: "ent_003", label: "Cap $500K", color: "#0D9488" },
    { from: "ent_002", to: "ent_001", label: "Mgmt $24K", color: "#D97706" },
    { from: "ent_001", to: "ent_003", label: "Loan $840K", color: "#1D4ED8" },
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Intercompany Transactions</h1>
          <p className="mt-1 text-sm text-muted">Loans, contributions, and balances between entities requiring elimination</p>
        </div>
        <button type="button" onClick={() => setRecordOpen(true)} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">+ Record Transaction</button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Total IC Loans Outstanding</p>
          <p className="font-mono text-xl font-semibold">{formatCAD(totalLoans)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Transactions This Month</p>
          <p className="font-mono text-xl font-semibold">4</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Pending Elimination</p>
          <p className="font-mono text-xl font-semibold text-amber-600">{pendingElim} transactions</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Last Reconciliation</p>
          <p className="font-mono text-lg font-semibold">Feb 28, 2026</p>
        </div>
      </div>

      <div className="mt-6 rounded-card border border-border bg-surface p-4 shadow-card">
        <h2 className="text-sm font-semibold text-muted">Entity Relationship Map</h2>
        <div className="relative h-[300px] w-full overflow-hidden rounded-lg bg-[var(--color-background)]">
          <svg viewBox="0 0 560 200" className="h-full w-full">
            {mapEdges.map((e, i) => {
              const fromN = mapNodes.find((n) => n.id === e.from);
              const toN = mapNodes.find((n) => n.id === e.to);
              if (!fromN || !toN) return null;
              const midX = (fromN.x + toN.x) / 2;
              const midY = (fromN.y + toN.y) / 2;
              return (
                <g key={i}>
                  <line x1={fromN.x + 60} y1={fromN.y + 15} x2={toN.x - 10} y2={toN.y + 15} stroke={e.color} strokeWidth="2" markerEnd="url(#arrow)" />
                  <text x={midX} y={midY - 5} textAnchor="middle" fontSize="10" fill="#475569">{e.label}</text>
                </g>
              );
            })}
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#64748B" /></marker>
            </defs>
            {mapNodes.map((n) => (
              <g key={n.id}>
                <rect x={n.x} y={n.y} width="120" height="30" rx="6" fill="white" stroke="#E2E0DB" strokeWidth="1" />
                <text x={n.x + 60} y={n.y + 20} textAnchor="middle" fontSize="11" fill="#0F172A">{n.name}</text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      <div className="mt-6">
        <FilterBar searchPlaceholder="" searchValue="" onSearchChange={() => {}} filters={filterBarFilters} onFilterChange={(k, v) => table.setFilter(k, v)} activeFilterCount={table.activeFilterCount} onClearAll={() => table.clearAllFilters()} resultsLabel={table.filteredCount === 0 ? "No transactions." : `Showing ${table.filteredCount} transaction(s).`} showSearch={false} />
      </div>

      <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="w-12 px-2 py-3" />
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">From Entity</th>
                <th className="px-4 py-3 font-medium">To Entity</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 text-right font-medium">Balance Outstanding</th>
                <th className="px-4 py-3 font-medium">Elimination</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {table.rows.map((row) => (
                <tr key={row.id} className="bg-surface">
                  <td className="w-12 px-2 py-3"><input type="checkbox" className="rounded border-border" /></td>
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{row.type}</td>
                  <td className="px-4 py-3 text-muted">{getFromEntity(row)}</td>
                  <td className="px-4 py-3 text-muted">{getToEntity(row)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(getAmount(row))}</td>
                  <td className="px-4 py-3 text-muted">{row.date}</td>
                  <td className="px-4 py-3 text-right font-mono">{row.balance != null ? formatCAD(row.balance) : "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${row.eliminationStatus === "Eliminated" ? "bg-green-100 text-green-800" : row.eliminationStatus === "Pending Elimination" ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-600"}`}>{row.eliminationStatus}</span>
                  </td>
                  <td className="px-4 py-3"><span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{row.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => setViewTxn(row)} className="text-primary hover:underline">View</button>
                    {row.type === "Loan" && row.status === "Active" && <button type="button" className="ml-2 text-primary hover:underline">Record Payment</button>}
                    <span className="mx-1 text-muted">|</span>
                    <button type="button" className="text-muted hover:underline">Edit</button>
                    {row.eliminationStatus === "Pending Elimination" && <button type="button" onClick={() => setEliminateTxn(row)} className="ml-1 text-muted hover:underline">Mark Eliminated</button>}
                    <button type="button" className="ml-1 text-muted hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {table.filteredCount > 0 && <Pagination page={table.page} totalPages={table.totalPages} pageSize={table.pageSize} totalCount={table.filteredCount} onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />}
      </div>

      <SlideOverPanel open={!!viewTxn} onClose={() => setViewTxn(null)} title="Transaction Details" width="default">
        {viewTxn && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-background p-3 text-sm">
              <p><span className="text-muted">Type:</span> {viewTxn.type}</p>
              <p><span className="text-muted">From:</span> {getFromEntity(viewTxn)}</p>
              <p><span className="text-muted">To:</span> {getToEntity(viewTxn)}</p>
              <p><span className="text-muted">Amount/Principal:</span> {formatCAD(getAmount(viewTxn))}</p>
              <p><span className="text-muted">Date:</span> {viewTxn.date}</p>
              <p><span className="text-muted">Status:</span> {viewTxn.status}</p>
              <p><span className="text-muted">Elimination:</span> {viewTxn.eliminationStatus}</p>
              {viewTxn.interestRate != null && <p><span className="text-muted">Interest Rate:</span> {viewTxn.interestRate}%</p>}
              {viewTxn.notes && <p><span className="text-muted">Notes:</span> {viewTxn.notes}</p>}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-muted">Transaction history</h3>
              <p className="mt-1 text-xs text-muted">Payment schedule, interest accruals would appear here.</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-muted">Journal entries</h3>
              <p className="mt-1 text-xs text-muted">Journal entries generated from this transaction.</p>
            </div>
            <button type="button" className="rounded border border-primary bg-primary/10 px-3 py-1 text-sm font-medium text-primary">Add Transaction</button>
          </div>
        )}
      </SlideOverPanel>

      <SlideOverPanel open={recordOpen} onClose={() => setRecordOpen(false)} title="Record Transaction" width="narrow">
        <div className="space-y-4">
          <div><label className="block text-xs font-medium text-muted">Transaction Type</label><select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm"><option>Loan</option><option>Capital Contribution</option><option>Dividend</option><option>Management Fee</option><option>Cost Sharing</option><option>Return of Capital</option><option>Intercompany Payable</option></select></div>
          <div><label className="block text-xs font-medium text-muted">From Entity</label><select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm">{ENTITIES.map((e) => <option key={e} value={e}>{e}</option>)}</select></div>
          <div><label className="block text-xs font-medium text-muted">To Entity</label><select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm">{ENTITIES.map((e) => <option key={e} value={e}>{e}</option>)}</select></div>
          <div><label className="block text-xs font-medium text-muted">Amount + Currency</label><div className="flex gap-2 mt-1"><input type="number" className="flex-1 rounded-input border border-border px-3 py-2 font-mono text-sm" /><select className="rounded-input border border-border bg-surface px-3 py-2 text-sm"><option>CAD</option><option>USD</option></select></div></div>
          <div><label className="block text-xs font-medium text-muted">Date</label><input type="date" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" /></div>
          <div id="interest-rate-field"><label className="block text-xs font-medium text-muted">Interest Rate (%)</label><input type="number" step={0.1} className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" placeholder="e.g. 2.0" /></div>
          <div><label className="block text-xs font-medium text-muted">Notes</label><textarea className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" rows={2} /></div>
          <div className="flex gap-2 border-t border-border pt-4">
            <button type="button" onClick={() => setRecordOpen(false)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
            <button type="button" onClick={() => { setRecordOpen(false); showToast("success", "Transaction recorded."); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Record Transaction</button>
          </div>
        </div>
      </SlideOverPanel>

      <ConfirmModal isOpen={!!eliminateTxn} onClose={() => setEliminateTxn(null)} onConfirm={handleMarkEliminated} title="Mark as Eliminated" message={eliminateTxn ? "Mark this intercompany balance as eliminated in consolidation?" : ""} confirmLabel="Mark Eliminated" confirmStyle="primary" />
    </div>
  );
}
