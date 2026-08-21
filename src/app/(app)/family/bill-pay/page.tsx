"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import {
  MOCK_BILL_PAY_INVOICES,
  type BillPayInvoice,
  type BillStatus,
} from "@/mock/mockBillPay";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "Draft", label: "Draft" },
  { value: "Pending Approval", label: "Pending Approval" },
  { value: "Approved", label: "Approved" },
  { value: "Paid", label: "Paid" },
  { value: "Overdue", label: "Overdue" },
];

const CATEGORY_OPTIONS = [
  { value: "", label: "All" },
  { value: "Property Management", label: "Property Management" },
  { value: "Utilities", label: "Utilities" },
  { value: "Professional", label: "Professional" },
  { value: "Household", label: "Household" },
  { value: "Personal", label: "Personal" },
  { value: "Charitable", label: "Charitable" },
  { value: "Other", label: "Other" },
];


function getStatusClass(s: BillStatus): string {
  switch (s) {
    case "Draft": return "bg-gray-100 text-gray-700";
    case "Pending Approval": return "bg-amber-100 text-amber-800";
    case "Approved": return "bg-blue-100 text-blue-800";
    case "Paid": return "bg-green-100 text-green-800";
    case "Overdue": return "bg-red-100 text-red-800 font-semibold";
    default: return "bg-gray-100 text-gray-700";
  }
}

function getAiMatchClass(conf: number): string {
  if (conf >= 96) return "bg-green-100 text-green-800";
  if (conf >= 80) return "bg-amber-100 text-amber-800";
  return "bg-red-100 text-red-800";
}

function getAiMatchLabel(conf: number): string {
  if (conf >= 96) return "AI Matched";
  if (conf >= 80) return "Review";
  return "Manual";
}

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function BillPayPage() {
  const { show: showToast } = useToast();
  const [invoices, setInvoices] = useState<BillPayInvoice[]>(() =>
    deepClone(MOCK_BILL_PAY_INVOICES)
  );
  const [reviewInvoice, setReviewInvoice] = useState<BillPayInvoice | null>(null);
  const [confirmApprove, setConfirmApprove] = useState<BillPayInvoice | null>(null);
  const [confirmPay, setConfirmPay] = useState<BillPayInvoice | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(true);

  const entities = useMemo(
    () => Array.from(new Set(invoices.map((i) => i.entityName))),
    [invoices]
  );
  const entityOpts = useMemo(
    () => [{ value: "", label: "All" }, ...entities.map((e) => ({ value: e, label: e }))],
    [entities]
  );

  const filterConfig = useMemo(
    () => ({
      search: {
        type: "search" as const,
        fields: ["vendorName", "invoiceNumber"],
        searchType: "fuzzy" as const,
      },
      status: { field: "status", type: "exact" as const },
      entityName: { field: "entityName", type: "exact" as const },
      category: { field: "category", type: "exact" as const },
    }),
    []
  );

  const table = useTableState<BillPayInvoice & Record<string, unknown>>(
    invoices as (BillPayInvoice & Record<string, unknown>)[],
    filterConfig,
    { initialSortKey: "dueDate", initialSortDir: "asc", initialPageSize: 10, urlKeyPrefix: "bill-pay" }
  );

  const filterBarFilters = useMemo(
    () => [
      { key: "status", label: "Status", value: String(table.filters.status ?? ""), options: STATUS_OPTIONS, placeholder: "Status" },
      { key: "entityName", label: "Entity", value: String(table.filters.entityName ?? ""), options: entityOpts, placeholder: "Entity" },
      { key: "category", label: "Category", value: String(table.filters.category ?? ""), options: CATEGORY_OPTIONS, placeholder: "Category" },
    ],
    [table.filters, entityOpts]
  );

  const headerCheckRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (headerCheckRef.current) headerCheckRef.current.indeterminate = table.isPartialSelected;
  }, [table.isPartialSelected]);

  const stats = useMemo(() => {
    const pending = invoices.filter((i) => i.status === "Pending Approval");
    const paid = invoices.filter((i) => i.status === "Paid");
    const overdue = invoices.filter((i) => i.status === "Overdue");
    const dueThisWeek = invoices.filter((i) => {
      if (["Paid", "Overdue"].includes(i.status)) return false;
      const due = new Date(i.dueDate);
      const now = new Date();
      const weekEnd = new Date(now);
      weekEnd.setDate(weekEnd.getDate() + 7);
      return due >= now && due <= weekEnd;
    });
    return {
      pendingAmount: pending.reduce((s, i) => s + (i.totalAmount ?? i.amount), 0),
      pendingCount: pending.length,
      dueThisWeekAmount: dueThisWeek.reduce((s, i) => s + (i.totalAmount ?? i.amount), 0),
      dueThisWeekCount: dueThisWeek.length,
      paidAmount: paid.reduce((s, i) => s + (i.totalAmount ?? i.amount), 0),
      paidCount: paid.length,
      overdueAmount: overdue.reduce((s, i) => s + (i.totalAmount ?? i.amount), 0),
      overdueCount: overdue.length,
    };
  }, [invoices]);

  const updateInvoice = (id: string, patch: Partial<BillPayInvoice>) => {
    setInvoices((prev) =>
      prev.map((i) => (i.id === id ? { ...i, ...patch } : i))
    );
    setReviewInvoice((r) => (r?.id === id ? { ...r, ...patch } : r));
  };

  const handleApprove = () => {
    if (!confirmApprove) return;
    updateInvoice(confirmApprove.id, {
      status: "Approved",
      approvedBy: "Robert Hartwell",
    });
    showToast("success", "Invoice approved");
    setConfirmApprove(null);
  };

  const handlePayNow = () => {
    if (!confirmPay) return;
    updateInvoice(confirmPay.id, {
      status: "Paid",
      paidAt: new Date().toISOString(),
    });
    showToast("success", `Payment of ${formatCAD(confirmPay.totalAmount ?? confirmPay.amount)} processed`);
    setConfirmPay(null);
  };

  const calendarDays = useMemo(() => {
    const out: { date: string; label: string; amount: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().slice(0, 10);
      const dayAmount = invoices
        .filter((inv) => inv.dueDate === dateStr && inv.status !== "Paid")
        .reduce((s, inv) => s + (inv.totalAmount ?? inv.amount), 0);
      out.push({
        date: dateStr,
        label: d.toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric" }),
        amount: dayAmount,
      });
    }
    return out;
  }, [invoices]);

  const maxCalAmount = Math.max(...calendarDays.map((d) => d.amount), 1);

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
            Bill Pay
          </h1>
          <p className="mt-1 text-sm text-muted">
            AI-powered accounts payable for all household and entity expenses
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
          >
            + Upload Invoice
          </button>
          <button
            type="button"
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
          >
            Import from Email
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-amber-200 bg-amber-50/50 p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-amber-800">Pending Approval</p>
          <p className="font-mono text-xl font-semibold text-amber-900">
            {formatCAD(stats.pendingAmount)}
          </p>
          <p className="text-xs text-amber-700">{stats.pendingCount} invoices</p>
        </div>
        <div className={`rounded-card border p-4 shadow-card ${stats.dueThisWeekCount && stats.overdueCount ? "border-red-200 bg-red-50/50" : "border-border bg-surface"}`}>
          <p className="text-xs font-medium uppercase text-muted">Due This Week</p>
          <p className={`font-mono text-xl font-semibold ${stats.overdueCount ? "text-red-700" : "text-[var(--color-sidebar)]"}`}>
            {formatCAD(stats.dueThisWeekAmount)}
          </p>
          <p className="text-xs text-muted">{stats.dueThisWeekCount} invoices</p>
        </div>
        <div className="rounded-card border border-green-200 bg-green-50/50 p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-green-800">Paid This Month</p>
          <p className="font-mono text-xl font-semibold text-green-900">
            {formatCAD(stats.paidAmount)}
          </p>
          <p className="text-xs text-green-700">{stats.paidCount} invoices</p>
        </div>
        <div className="rounded-card border border-red-200 bg-red-50/50 p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-red-800">Overdue</p>
          <p className="font-mono text-xl font-semibold text-red-900">
            {formatCAD(stats.overdueAmount)}
          </p>
          <p className="text-xs text-red-700">{stats.overdueCount} invoice(s)</p>
        </div>
      </div>

      <div className="mt-6">
        <FilterBar
          searchPlaceholder="Search vendor, invoice #..."
          searchValue={String(table.filters.search ?? "")}
          onSearchChange={(v) => table.setFilter("search", v)}
          filters={filterBarFilters}
          onFilterChange={(k, v) => table.setFilter(k, v)}
          activeFilterCount={table.activeFilterCount}
          onClearAll={() => table.clearAllFilters()}
          resultsLabel={table.filteredCount === 0 ? "No invoices match." : `Showing ${table.filteredCount} invoice(s).`}
        />
      </div>

      {table.selectedIds.size > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-card border border-primary/30 bg-primary/5 px-4 py-3">
          <span className="font-medium text-[var(--color-sidebar)]">
            {table.selectedIds.size} selected
            <button type="button" onClick={() => table.clearSelection()} className="ml-2 text-sm text-muted hover:underline">Deselect all</button>
          </span>
          <span className="flex gap-2">
            <button type="button" className="rounded-input border border-primary bg-primary px-3 py-1.5 text-sm font-medium text-white hover:bg-primary/90">Approve Selected</button>
            <button type="button" className="rounded-input border border-border bg-surface px-3 py-1.5 text-sm hover:bg-[var(--color-background)]">Export</button>
          </span>
        </div>
      )}

      <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="w-12 px-2 py-3">
                  <input
                    ref={headerCheckRef}
                    type="checkbox"
                    checked={table.isAllSelected}
                    onChange={() => table.toggleSelectAll()}
                    className="rounded border-border"
                  />
                </th>
                <th className="px-4 py-3 font-medium">Vendor</th>
                <th className="px-4 py-3 font-medium">Invoice #</th>
                <th className="px-4 py-3 font-medium">Due Date</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Entity</th>
                <th className="px-4 py-3 font-medium">AI Match</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {table.filteredCount === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-muted">No invoices match your filters.</td>
                </tr>
              ) : (
                table.rows.map((row, idx) => (
                  <tr key={row.id} className={idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"}>
                    <td className="w-12 px-2 py-3">
                      <input
                        type="checkbox"
                        checked={table.isSelected(row.id)}
                        onChange={() => table.toggleSelect(row.id)}
                        className="rounded border-border"
                      />
                    </td>
                    <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{row.vendorName}</td>
                    <td className="px-4 py-3 font-mono text-muted">{row.invoiceNumber}</td>
                    <td className="px-4 py-3 text-muted">{row.dueDate}</td>
                    <td className="px-4 py-3 text-right font-mono text-[var(--color-sidebar)]">
                      {row.currency} {formatCAD(row.totalAmount ?? row.amount)}
                    </td>
                    <td className="px-4 py-3 text-muted">{row.category}</td>
                    <td className="px-4 py-3 text-muted">{row.entityName}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getAiMatchClass(row.aiConfidence)}`}>
                        {getAiMatchLabel(row.aiConfidence)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getStatusClass(row.status as BillStatus)}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex flex-wrap gap-1">
                        <button type="button" onClick={() => setReviewInvoice(row)} className="text-xs font-medium text-primary hover:underline">Review</button>
                        {row.status === "Pending Approval" && (
                          <button type="button" onClick={() => setConfirmApprove(row)} className="text-xs font-medium text-primary hover:underline">Approve</button>
                        )}
                        {row.status === "Approved" && (
                          <button type="button" onClick={() => setConfirmPay(row)} className="text-xs font-medium text-primary hover:underline">Pay Now</button>
                        )}
                        {row.status === "Paid" && row.glEntryId && (
                          <Link href={`/family/ledger?highlight=${encodeURIComponent(row.glEntryId)}`} className="text-xs font-medium text-primary hover:underline">View in Ledger</Link>
                        )}
                        <button type="button" className="text-xs text-muted hover:underline">Edit</button>
                        <button type="button" className="text-xs text-muted hover:underline">Reject</button>
                        <button type="button" className="text-xs text-muted hover:underline">Download</button>
                        <button type="button" className="text-xs text-muted hover:underline">Delete</button>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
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

      <div className="mt-8 rounded-card border border-border bg-surface shadow-card">
        <button
          type="button"
          onClick={() => setCalendarOpen(!calendarOpen)}
          className="flex w-full items-center justify-between px-6 py-4 text-left"
        >
          <span className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
            Upcoming Payment Calendar
          </span>
          <span className="text-muted">{calendarOpen ? "▾" : "▸"}</span>
        </button>
        {calendarOpen && (
          <div className="border-t border-border px-6 pb-6 pt-2">
            <div className="flex flex-wrap gap-4">
              {calendarDays.map((d) => (
                <div key={d.date} className="min-w-[100px] rounded-lg border border-border bg-background p-3 text-center">
                  <p className="text-xs font-medium text-muted">{d.label}</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[var(--color-sidebar)]">
                    {d.amount > 0 ? formatCAD(d.amount) : "$0"}
                  </p>
                  {d.amount > 0 && (
                    <div
                      className="mx-auto mt-2 h-1.5 rounded-full bg-amber-400"
                      style={{ width: `${Math.max(10, (d.amount / maxCalAmount) * 80)}%` }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <SlideOverPanel
        open={!!reviewInvoice}
        onClose={() => setReviewInvoice(null)}
        title="Invoice Review"
        width="narrow"
      >
        {reviewInvoice && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getStatusClass(reviewInvoice.status as BillStatus)}`}>
                {reviewInvoice.status}
              </span>
            </div>
            <div className="rounded-lg border border-border bg-[#FAFAF8] p-4 font-mono text-sm shadow-inner">
              <p className="font-semibold text-[var(--color-sidebar)]">{reviewInvoice.vendorName}</p>
              <p className="text-muted">1200 Bay Street, Suite 400 · Toronto, ON M5R 2A5</p>
              <p className="mt-2">Invoice #: {reviewInvoice.invoiceNumber}</p>
              <p>Date: {reviewInvoice.invoiceDate}</p>
              <hr className="my-2 border-border" />
              <p>Bill To: {reviewInvoice.entityName}</p>
              <p>Due Date: {reviewInvoice.dueDate}</p>
              <hr className="my-2 border-border" />
              <p>{reviewInvoice.notes || "Description"}</p>
              <p className="text-right">{(reviewInvoice.totalAmount ?? reviewInvoice.amount).toLocaleString("en-CA", { minimumFractionDigits: 2 })}</p>
              <p className="text-right text-muted">HST (13%) {(reviewInvoice.taxAmount ?? 0).toLocaleString("en-CA", { minimumFractionDigits: 2 })}</p>
              <p className="text-right font-semibold">TOTAL {(reviewInvoice.totalAmount ?? reviewInvoice.amount + (reviewInvoice.taxAmount ?? 0)).toLocaleString("en-CA", { minimumFractionDigits: 2 })}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-sidebar)]">AI Extracted Data</h3>
              <span className="rounded-full bg-[var(--color-secondary)]/20 px-2 py-0.5 text-xs font-medium text-[var(--color-secondary)]">{reviewInvoice.aiConfidence}% confidence</span>
              <dl className="mt-3 grid gap-2 text-sm">
                <div><dt className="text-muted">Vendor</dt><dd>{reviewInvoice.vendorName}</dd></div>
                <div><dt className="text-muted">Invoice #</dt><dd>{reviewInvoice.invoiceNumber}</dd></div>
                <div><dt className="text-muted">Due Date</dt><dd>{reviewInvoice.dueDate}</dd></div>
                <div><dt className="text-muted">Amount</dt><dd>{formatCAD(reviewInvoice.amount)}</dd></div>
                <div><dt className="text-muted">Category</dt><dd>{reviewInvoice.category}</dd></div>
                <div><dt className="text-muted">Entity</dt><dd>{reviewInvoice.entityName}</dd></div>
                <div><dt className="text-muted">Payment Method</dt><dd>{reviewInvoice.paymentMethod}</dd></div>
                {reviewInvoice.category === "Household" && (
                  <p className="text-xs text-muted mt-2 rounded border border-border bg-[var(--color-background)] p-2">Household staff payments appear in the payee&apos;s Household Book when the payee is a family member.</p>
                )}
                {reviewInvoice.status === "Paid" && reviewInvoice.glEntryId && (
                  <p className="mt-2"><Link href={`/family/ledger?highlight=${encodeURIComponent(reviewInvoice.glEntryId)}`} className="text-sm font-medium text-primary hover:underline">View in Consolidated Ledger →</Link></p>
                )}
              </dl>
            </div>
            <div className="rounded-lg border border-border bg-background p-3 text-sm">
              <p className="font-medium text-[var(--color-sidebar)]">3-Way Match Status</p>
              <p className="text-muted">✓ Invoice: Matched</p>
              <p className="text-muted">✓ PO: Not Required (&lt; $25,000 threshold)</p>
              <p className="text-muted">✓ Receipt/Service Confirmation: Pending</p>
              <button type="button" className="mt-2 rounded border border-[var(--color-secondary)] bg-[var(--color-secondary)]/10 px-2 py-1 text-xs font-medium text-[var(--color-secondary)]">Mark Service Confirmed</button>
            </div>
            <div className="flex gap-2 border-t border-border pt-4">
              <button type="button" className="rounded border border-[var(--color-danger)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--color-danger)] hover:bg-red-50">Reject Invoice</button>
              <button type="button" onClick={() => { updateInvoice(reviewInvoice.id, { status: "Approved", approvedBy: "Robert Hartwell" }); showToast("success", "Invoice approved"); setReviewInvoice(null); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">Approve & Schedule Payment</button>
            </div>
          </div>
        )}
      </SlideOverPanel>

      <ConfirmModal
        isOpen={!!confirmApprove}
        onClose={() => setConfirmApprove(null)}
        onConfirm={handleApprove}
        title="Approve payment?"
        message={confirmApprove ? `Approve payment of ${formatCAD(confirmApprove.totalAmount ?? confirmApprove.amount)} to ${confirmApprove.vendorName}? Payment method: ${confirmApprove.paymentMethod} · Entity: ${confirmApprove.entityName}` : ""}
        confirmLabel="Approve"
        confirmStyle="primary"
      />
      <ConfirmModal
        isOpen={!!confirmPay}
        onClose={() => setConfirmPay(null)}
        onConfirm={handlePayNow}
        title="Process payment?"
        message={confirmPay ? `Process payment of ${formatCAD(confirmPay.totalAmount ?? confirmPay.amount)} via ${confirmPay.paymentMethod}? From: ${confirmPay.entityName} — RBC Account ***4821` : ""}
        confirmLabel="Process Payment"
        confirmStyle="primary"
      />
    </div>
  );
}
