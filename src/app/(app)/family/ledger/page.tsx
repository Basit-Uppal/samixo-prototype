"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  MOCK_LEDGER_TRANSACTIONS,
  MOCK_COA_ACCOUNTS,
  type LedgerTransaction,
  type LedgerSource,
} from "@/mock/mockIntercompany";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

function formatCAD(n: number): string {
  return n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function formatAmt(n: number | null): string {
  if (n == null || n === 0) return "—";
  return formatCAD(n);
}

function getSourceClass(s: LedgerSource): string {
  switch (s) {
    case "Bank Feed": return "bg-blue-100 text-blue-800";
    case "Manual": return "bg-gray-100 text-gray-800";
    case "AI Agent": return "bg-teal-100 text-teal-800";
    case "Payroll": return "bg-amber-100 text-amber-800";
    case "Bill Pay": return "bg-purple-100 text-purple-800";
    case "Investment": return "bg-indigo-100 text-indigo-800";
    case "Intercompany": return "bg-cyan-100 text-cyan-800";
    case "Adjustment": return "bg-slate-100 text-slate-800";
    default: return "bg-gray-100 text-gray-600";
  }
}

const ENTITY_OPTIONS = [
  { value: "", label: "All Entities" },
  ...Array.from(new Set(MOCK_LEDGER_TRANSACTIONS.map((t) => t.entityName))).map((n) => ({ value: n, label: n })),
];
const TYPE_OPTIONS = [
  { value: "", label: "All" },
  { value: "Debit", label: "Debit" },
  { value: "Credit", label: "Credit" },
];
const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "Posted", label: "Posted" },
  { value: "Pending", label: "Pending" },
  { value: "Reversed", label: "Reversed" },
];
const ACCOUNT_OPTIONS = [
  { value: "", label: "All" },
  ...MOCK_COA_ACCOUNTS.map((a) => ({ value: a.code, label: `${a.code} — ${a.name}` })),
];

function getJeLines(rows: LedgerTransaction[]): { account: string; debit: number; credit: number }[] {
  const byRef = rows.reduce((acc, r) => {
    const key = `${r.reference}-${r.entityId}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {} as Record<string, LedgerTransaction[]>);
  const firstKey = Object.keys(byRef)[0];
  const lines = firstKey ? byRef[firstKey] : [];
  return lines.map((r) => ({
    account: `${r.accountCode} - ${r.accountName}`,
    debit: r.debit ?? 0,
    credit: r.credit ?? 0,
  }));
}

export default function ConsolidatedLedgerPage() {
  const { show: showToast } = useToast();
  const [txns, setTxns] = useState<LedgerTransaction[]>(() => deepClone(MOCK_LEDGER_TRANSACTIONS));
  const [viewRef, setViewRef] = useState<{ reference: string; entityId: string; entityName: string } | null>(null);
  const [reverseTxn, setReverseTxn] = useState<LedgerTransaction | null>(null);
  const [manualJeOpen, setManualJeOpen] = useState(false);
  const [entityFilter, setEntityFilter] = useState("");

  const searchParams = useSearchParams();
  const highlightRef = searchParams?.get("highlight") ?? null;

  const filterConfig = useMemo(
    () => ({
      search: { type: "search" as const, fields: ["description", "accountCode", "accountName", "reference"], searchType: "fuzzy" as const },
      reference: { field: "reference", type: "exact" as const },
      entityName: { field: "entityName", type: "exact" as const },
      accountCode: { field: "accountCode", type: "exact" as const },
      status: { field: "status", type: "exact" as const },
      typeDebitCredit: {
        field: "debit",
        type: "exact" as const,
        predicate: (row: LedgerTransaction & Record<string, unknown>, value: unknown) => {
          if (!value) return true;
          const r = row as LedgerTransaction;
          return value === "Debit" ? r.debit != null && r.debit > 0 : r.credit != null && r.credit > 0;
        },
      },
      flagged: { field: "flagged", type: "exact" as const },
    }),
    []
  );

  const table = useTableState<LedgerTransaction & Record<string, unknown>>(
    txns as (LedgerTransaction & Record<string, unknown>)[],
    filterConfig,
    { initialSortKey: "date", initialSortDir: "desc", initialPageSize: 15, urlKeyPrefix: "ledger" }
  );

  useEffect(() => {
    if (highlightRef && table.setFilter) {
      table.setFilter("reference", highlightRef);
    }
  }, [highlightRef]); // eslint-disable-line react-hooks/exhaustive-deps

  const filterBarFilters = useMemo(
    () => [
      { key: "reference", label: "Reference", value: String(table.filters.reference ?? ""), options: [{ value: "", label: "All" }, ...Array.from(new Set(txns.map((t) => t.reference))).slice(0, 20).map((r) => ({ value: r, label: r }))], placeholder: "Reference" },
      { key: "entityName", label: "Entity", value: String(table.filters.entityName ?? ""), options: ENTITY_OPTIONS, placeholder: "Entity" },
      { key: "accountCode", label: "Account", value: String(table.filters.accountCode ?? ""), options: ACCOUNT_OPTIONS, placeholder: "Account" },
      { key: "typeDebitCredit", label: "Type", value: String(table.filters.typeDebitCredit ?? ""), options: TYPE_OPTIONS, placeholder: "Type" },
      { key: "status", label: "Status", value: String(table.filters.status ?? ""), options: STATUS_OPTIONS, placeholder: "Status" },
    ],
    [table.filters]
  );

  const viewJeRows = useMemo(() => {
    if (!viewRef) return [];
    return txns.filter((t) => t.reference === viewRef.reference && t.entityId === viewRef.entityId);
  }, [viewRef, txns]);
  const viewJeLines = useMemo(() => getJeLines(viewJeRows), [viewJeRows]);
  const viewJeTotalDebit = viewJeLines.reduce((s, l) => s + l.debit, 0);
  const viewJeTotalCredit = viewJeLines.reduce((s, l) => s + l.credit, 0);
  const viewJeFirst = viewJeRows[0];

  const handleReverse = () => {
    if (!reverseTxn) return;
    setTxns((prev) => {
      const next = prev.map((t) => (t.id === reverseTxn.id ? { ...t, status: "Reversed" as const } : t));
      const revId = `led_rev_${Date.now()}`;
      next.unshift({
        id: revId,
        date: new Date().toISOString().slice(0, 10),
        entityId: reverseTxn.entityId,
        entityName: reverseTxn.entityName,
        reference: `REV-${reverseTxn.reference}`,
        description: `Reversing: ${reverseTxn.description}`,
        accountCode: reverseTxn.accountCode,
        accountName: reverseTxn.accountName,
        debit: reverseTxn.credit,
        credit: reverseTxn.debit,
        runningBalance: 0,
        source: "Adjustment",
        status: "Posted",
      });
      return next;
    });
    setReverseTxn(null);
    showToast("success", "Reversing entry created.");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Consolidated Ledger</h1>
          <p className="mt-1 text-sm text-muted">All transactions across all entities in one view</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={entityFilter || (table.filters.entityName as string) || ""} onChange={(e) => { setEntityFilter(e.target.value); table.setFilter("entityName", e.target.value); }} className="rounded-input border border-border bg-surface px-3 py-2 text-sm">
            {ENTITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button type="button" onClick={() => setManualJeOpen(true)} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">+ Manual Journal Entry</button>
        </div>
      </div>

      {highlightRef && (
        <div className="mt-4 flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 px-4 py-2 text-sm">
          <span className="text-[var(--color-sidebar)]">Showing journal entry <strong className="font-mono">{highlightRef}</strong></span>
          <button type="button" onClick={() => table.setFilter("reference", "")} className="text-primary hover:underline font-medium">Clear filter</button>
        </div>
      )}
      <div className="mt-6">
        <FilterBar searchPlaceholder="Search description, account, reference..." searchValue={String(table.filters.search ?? "")} onSearchChange={(v) => table.setFilter("search", v)} filters={filterBarFilters} onFilterChange={(k, v) => table.setFilter(k, v)} activeFilterCount={table.activeFilterCount} onClearAll={() => table.clearAllFilters()} resultsLabel={table.filteredCount === 0 ? "No transactions." : `Showing ${table.filteredCount} transaction(s).`} />
      </div>

      <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="w-12 px-2 py-3" />
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Entity</th>
                <th className="px-4 py-3 font-medium">Reference #</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 font-medium">Account (CoA)</th>
                <th className="px-4 py-3 text-right font-medium">Debit</th>
                <th className="px-4 py-3 text-right font-medium">Credit</th>
                <th className="px-4 py-3 text-right font-medium">Running Balance</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {table.rows.map((row) => {
                const isHighlighted = highlightRef && (row as LedgerTransaction).reference === highlightRef;
                return (
                <tr key={row.id} className={`bg-surface ${(row as LedgerTransaction).flagged ? "border-l-4 border-amber-500" : ""} ${isHighlighted ? "bg-primary/10 border-l-4 border-primary" : ""}`}>
                  <td className="w-12 px-2 py-3"><input type="checkbox" className="rounded border-border" /></td>
                  <td className="px-4 py-3 font-mono text-muted">{row.date}</td>
                  <td className="px-4 py-3"><span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{row.entityName}</span></td>
                  <td className="px-4 py-3 font-mono text-muted">{row.reference}</td>
                  <td className="px-4 py-3 text-[var(--color-sidebar)] max-w-[200px] truncate" title={row.description}>{row.description}</td>
                  <td className="px-4 py-3 text-muted">{row.accountCode} — {row.accountName}</td>
                  <td className="px-4 py-3 text-right font-mono">{row.debit != null && row.debit > 0 ? formatAmt(row.debit) : "—"}</td>
                  <td className="px-4 py-3 text-right font-mono text-[var(--color-secondary)]">{row.credit != null && row.credit > 0 ? formatAmt(row.credit) : "—"}</td>
                  <td className={`px-4 py-3 text-right font-mono ${row.runningBalance < 0 ? "text-[var(--color-danger)]" : ""}`}>{row.runningBalance < 0 ? `(${formatAmt(-row.runningBalance)})` : formatAmt(row.runningBalance)}</td>
                  <td className="px-4 py-3"><span className={`rounded px-2 py-0.5 text-xs ${getSourceClass(row.source)}`}>{row.source}</span></td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${row.status === "Posted" ? "bg-green-100 text-green-800" : row.status === "Pending" ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-600"}`}>{row.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => setViewRef({ reference: row.reference, entityId: row.entityId, entityName: row.entityName })} className="text-primary hover:underline">View</button>
                    <span className="mx-1 text-muted">|</span>
                    <button type="button" onClick={() => setReverseTxn(row)} className="text-muted hover:underline">Reverse Entry</button>
                    <button type="button" className="ml-1 text-muted hover:underline">Edit</button>
                    <button type="button" className="ml-1 text-muted hover:underline">Flag</button>
                    <button type="button" className="ml-1 text-muted hover:underline">Export</button>
                  </td>
                </tr>
              );
              })}
            </tbody>
          </table>
        </div>
        {table.filteredCount > 0 && <Pagination page={table.page} totalPages={table.totalPages} pageSize={table.pageSize} totalCount={table.filteredCount} onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />}
      </div>

      <SlideOverPanel open={!!viewRef} onClose={() => setViewRef(null)} title={`Journal Entry ${viewRef?.reference ?? ""}`} width="default">
        {viewRef && viewJeFirst && (
          <div className="space-y-4 font-mono text-sm">
            <div className="rounded-lg border border-border bg-[#FAFAF8] p-4">
              <p><strong>Journal Entry #{viewRef.reference}</strong></p>
              <p className="mt-1 text-muted">Date: {viewJeFirst.date}</p>
              <p className="text-muted">Entity: {viewRef.entityName}</p>
              <p className="text-muted">Source: {viewJeFirst.source}</p>
            </div>
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="min-w-full">
                <thead className="bg-[var(--color-background)] text-xs">
                  <tr><th className="px-3 py-2 text-left font-medium">Account</th><th className="px-3 py-2 text-right font-medium">Debit</th><th className="px-3 py-2 text-right font-medium">Credit</th></tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {viewJeLines.map((l, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2">{l.account}</td>
                      <td className="px-3 py-2 text-right">{l.debit > 0 ? `$${formatCAD(l.debit)}` : ""}</td>
                      <td className="px-3 py-2 text-right text-[var(--color-secondary)]">{l.credit > 0 ? `$${formatCAD(l.credit)}` : ""}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t-2 border-border bg-background font-semibold">
                  <tr><td className="px-3 py-2">TOTAL</td><td className="px-3 py-2 text-right">${formatCAD(viewJeTotalDebit)}</td><td className="px-3 py-2 text-right">${formatCAD(viewJeTotalCredit)}</td></tr>
                </tfoot>
              </table>
            </div>
            <p className="text-muted">Description: {viewJeFirst.description}</p>
            <p className="text-xs text-muted">Created by: Payroll Agent · 10:42 AM</p>
            <div className="flex gap-2 border-t border-border pt-4">
              <button type="button" className="rounded border border-border px-3 py-1 text-sm text-muted">Download</button>
              <button type="button" onClick={() => setViewRef(null)} className="rounded border border-primary bg-primary px-3 py-1 text-sm text-white">Close</button>
            </div>
          </div>
        )}
      </SlideOverPanel>

      <SlideOverPanel open={manualJeOpen} onClose={() => setManualJeOpen(false)} title="Manual Journal Entry" width="default">
        <div className="space-y-4">
          <p className="text-sm text-muted">Add debit/credit lines. Debits must equal credits before save.</p>
          <div><label className="block text-xs font-medium text-muted">Date</label><input type="date" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs font-medium text-muted">Entity</label><select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm">{ENTITY_OPTIONS.filter((o) => o.value).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
          <div><label className="block text-xs font-medium text-muted">Reference</label><input type="text" placeholder="e.g. MAN-2026-050" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" /></div>
          <div>
            <label className="block text-xs font-medium text-muted">Lines</label>
            <div className="mt-2 space-y-2 rounded-lg border border-border p-2">
              <div className="flex gap-2"><select className="flex-1 rounded-input border border-border px-2 py-1 text-sm">{MOCK_COA_ACCOUNTS.map((a) => <option key={a.code} value={a.code}>{a.code} — {a.name}</option>)}</select><input type="number" placeholder="Debit" className="w-24 rounded-input border border-border px-2 py-1 text-right text-sm" /><input type="number" placeholder="Credit" className="w-24 rounded-input border border-border px-2 py-1 text-right text-sm" /></div>
              <div className="flex gap-2"><select className="flex-1 rounded-input border border-border px-2 py-1 text-sm">{MOCK_COA_ACCOUNTS.map((a) => <option key={a.code} value={a.code}>{a.code} — {a.name}</option>)}</select><input type="number" placeholder="Debit" className="w-24 rounded-input border border-border px-2 py-1 text-right text-sm" /><input type="number" placeholder="Credit" className="w-24 rounded-input border border-border px-2 py-1 text-right text-sm" /></div>
            </div>
            <button type="button" className="mt-2 text-sm text-primary hover:underline">+ Add line</button>
          </div>
          <div><label className="block text-xs font-medium text-muted">Description</label><textarea className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" rows={2} /></div>
          <div className="flex gap-2 border-t border-border pt-4">
            <button type="button" onClick={() => setManualJeOpen(false)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
            <button type="button" className="rounded border border-border px-4 py-2 text-sm">Save Draft</button>
            <button type="button" onClick={() => { setManualJeOpen(false); showToast("success", "Journal entry posted."); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Post Entry</button>
          </div>
        </div>
      </SlideOverPanel>

      <ConfirmModal isOpen={!!reverseTxn} onClose={() => setReverseTxn(null)} onConfirm={handleReverse} title="Reverse Journal Entry" message={reverseTxn ? "Reverse this journal entry? A reversing entry will be created as of today." : ""} confirmLabel="Reverse Entry" confirmStyle="primary" />
    </div>
  );
}
