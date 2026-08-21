"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import { DocumentUploadModal, type DocumentRecord } from "@/components/DocumentUploadModal";
import { useToast } from "@/components/Toast";
import { useTableState } from "@/hooks/useTableState";
import { useRowAction } from "@/hooks/useRowAction";
import { FilterBar, type FilterOption } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { ConfirmModal } from "@/components/ConfirmModal";
import { deepClone } from "@/mock/mockApi";

const MOCK_CLIENTS = [
  { id: "c1", name: "Brightside Logistics LLC" },
  { id: "c2", name: "NovaTech Solutions" },
  { id: "c3", name: "Harborview Clinic" },
  { id: "c4", name: "Summit Manufacturing" },
  { id: "c5", name: "Evergreen Retail Co." },
];

const INITIAL_DOCUMENTS = [
  { id: "doc1", name: "Bank_Statement_Oct_2024.pdf", client: "Brightside Logistics LLC", type: "Bank Statement", taxYear: "FY2025", uploadedBy: "James Miller", uploadedAt: "Oct 28, 2024 9:15 AM", status: "Approved", confidence: 98 },
  { id: "doc2", name: "Invoice_1042_Acme.pdf", client: "Brightside Logistics LLC", type: "Invoice", taxYear: "FY2024", uploadedBy: "James Miller", uploadedAt: "Oct 28, 2024 8:42 AM", status: "Needs Review", confidence: 87 },
  { id: "doc3", name: "Q3_Trial_Balance.xlsx", client: "NovaTech Solutions", type: "Trial Balance", taxYear: "FY2024", uploadedBy: "Amelia Chen", uploadedAt: "Oct 27, 2024 4:20 PM", status: "Approved", confidence: 100 },
  { id: "doc4", name: "Receipts_Sept.pdf", client: "Harborview Clinic", type: "Receipts", taxYear: "FY2023", uploadedBy: "Priya Rao", uploadedAt: "Oct 26, 2024 11:00 AM", status: "Extraction Failed", confidence: 45 },
  { id: "doc5", name: "Contract_Service_Agreement.pdf", client: "Brightside Logistics LLC", type: "Contract", taxYear: "FY2022", uploadedBy: "James Miller", uploadedAt: "Oct 25, 2024 2:30 PM", status: "Approved", confidence: 92 },
  { id: "doc6", name: "Payroll_Summary_Q3.pdf", client: "Summit Manufacturing", type: "Payroll", taxYear: "FY2024", uploadedBy: "Marcus Lee", uploadedAt: "Oct 24, 2024 10:15 AM", status: "Processing", confidence: 0 },
  { id: "doc7", name: "Vendor_Invoice_8821.pdf", client: "Evergreen Retail Co.", type: "Invoice", taxYear: "Ongoing", uploadedBy: "Amelia Chen", uploadedAt: "Oct 23, 2024 3:45 PM", status: "Needs Review", confidence: 76 },
  { id: "doc8", name: "Bank_Reconciliation_Sept.pdf", client: "NovaTech Solutions", type: "Bank Statement", taxYear: "FY2023", uploadedBy: "James Miller", uploadedAt: "Oct 22, 2024 9:00 AM", status: "Approved", confidence: 95 },
];

type DocStatus = "Approved" | "Needs Review" | "Processing" | "Extraction Failed";

type DocRow = {
  id: string;
  name: string;
  client: string;
  type: string;
  taxYear: string;
  uploadedBy: string;
  uploadedAt: string;
  status: string;
  confidence: number;
};

function docRecordToRow(d: DocumentRecord, index: number): DocRow {
  return {
    id: d.id,
    name: d.name,
    client: d.clientName,
    type: d.type,
    taxYear: d.taxYear ?? "FY2024",
    uploadedBy: "James Miller",
    uploadedAt: d.uploadedAt ?? new Date().toLocaleString(),
    status: d.status,
    confidence: d.status === "Processing" ? 0 : 85,
  };
}

const STATUS_OPTIONS: FilterOption[] = [
  { value: "", label: "All" },
  { value: "Approved", label: "Approved" },
  { value: "Needs Review", label: "Needs Review" },
  { value: "Processing", label: "Processing" },
  { value: "Extraction Failed", label: "Extraction Failed" },
];

const TYPE_OPTIONS: FilterOption[] = [
  { value: "", label: "All" },
  { value: "Bank Statement", label: "Bank Statement" },
  { value: "Invoice", label: "Invoice" },
  { value: "Trial Balance", label: "Trial Balance" },
  { value: "Receipts", label: "Receipts" },
  { value: "Contract", label: "Contract" },
  { value: "Payroll", label: "Payroll" },
];

function exportToCSV(rows: DocRow[], filename: string) {
  const headers = ["Name", "Client", "Type", "Tax Year", "Uploaded By", "Uploaded At", "Status", "Confidence"];
  const lines = [headers.join(",")];
  rows.forEach((r) => {
    lines.push([r.name, r.client, r.type, r.taxYear, r.uploadedBy, r.uploadedAt, r.status, String(r.confidence)].map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","));
  });
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function DocumentsPage() {
  const { show: showToast } = useToast();
  const [documents, setDocuments] = useState<DocRow[]>(() => deepClone(INITIAL_DOCUMENTS));
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ open: boolean; ids: string[]; names: string[] }>({ open: false, ids: [], names: [] });

  const filterConfig = useMemo(
    () => ({
      search: { type: "search" as const, fields: ["name", "client"], searchType: "fuzzy" as const },
      status: { field: "status", type: "exact" as const },
      type: { field: "type", type: "exact" as const },
      client: { field: "client", type: "exact" as const },
    }),
    []
  );

  const table = useTableState<DocRow>(documents, filterConfig, {
    initialSortKey: "uploadedAt",
    initialSortDir: "desc",
    initialPageSize: 10,
    urlKeyPrefix: "documents",
  });

  const { executeAction, actioningIds } = useRowAction();

  const handleUploadComplete = useCallback(
    (uploadedDocs: DocumentRecord[]) => {
      const newRows = uploadedDocs.map((d, i) => docRecordToRow(d, i));
      setDocuments((prev) => [...newRows, ...prev]);
      showToast("success", `${uploadedDocs.length} document(s) uploaded. Extraction running in background.`);
      setTimeout(() => showToast("info", "View Documents to see status."), 500);
    },
    [showToast]
  );

  const handleApprove = useCallback(
    (id: string) => {
      executeAction({
        ids: [id],
        action: "approve",
        onExecute: () => new Promise((r) => setTimeout(r, 300)),
        onSuccess: () => {
          setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, status: "Approved" as const } : d)));
          showToast("success", "Document approved");
        },
      });
    },
    [executeAction, showToast]
  );

  const handleDelete = useCallback(
    (ids: string[]) => {
      const names = ids.map((id) => documents.find((d) => d.id === id)?.name ?? id);
      setConfirmDelete({ open: true, ids, names });
    },
    [documents]
  );

  const confirmDeleteRun = useCallback(() => {
    const { ids } = confirmDelete;
    setDocuments((prev) => prev.filter((d) => !ids.includes(d.id)));
    table.clearSelection();
    setConfirmDelete({ open: false, ids: [], names: [] });
    showToast("success", `${ids.length} document(s) deleted`);
  }, [confirmDelete, table]);

  const handleExport = useCallback(() => {
    const toExport = table.selectedIds.size > 0
      ? table.rows.filter((r) => table.isSelected(r.id))
      : table.rows;
    if (toExport.length === 0) {
      showToast("warning", "No rows to export");
      return;
    }
    exportToCSV(toExport, `documents_${new Date().toISOString().slice(0, 10)}.csv`);
    showToast("success", `Exported ${toExport.length} rows`);
    table.clearSelection();
  }, [table, showToast]);

  const headerCheckRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    const el = headerCheckRef.current;
    if (el) el.indeterminate = table.isPartialSelected;
  }, [table.isPartialSelected]);

  const filterBarFilters = useMemo(
    () => [
      { key: "client", label: "Client", value: String(table.filters.client ?? ""), options: [{ value: "", label: "All" }, ...MOCK_CLIENTS.map((c) => ({ value: c.name, label: c.name }))], placeholder: "Client" },
      { key: "type", label: "Type", value: String(table.filters.type ?? ""), options: TYPE_OPTIONS, placeholder: "Type" },
      { key: "status", label: "Status", value: String(table.filters.status ?? ""), options: STATUS_OPTIONS, placeholder: "Status" },
    ],
    [table.filters]
  );

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Documents</h1>
          <p className="mt-1 text-sm text-muted">All uploaded documents across clients</p>
        </div>
        <button
          type="button"
          onClick={() => setUploadModalOpen(true)}
          className="shrink-0 rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Upload Document
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Uploaded", value: documents.length },
          { label: "Processing", value: documents.filter((d) => d.status === "Processing").length },
          { label: "Needs Review", value: documents.filter((d) => d.status === "Needs Review").length },
          { label: "Approved", value: documents.filter((d) => d.status === "Approved").length },
        ].map((stat) => (
          <div key={stat.label} className="rounded-card border border-border bg-surface p-4 shadow-card">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">{stat.label}</p>
            <p className="mt-1 font-display text-2xl font-semibold text-[var(--color-sidebar)]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        {table.selectedIds.size > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-primary/30 bg-primary/5 px-4 py-3">
            <span className="font-medium text-[var(--color-sidebar)]">
              {table.selectedIds.size} selected
              {table.filteredCount > table.rows.length && (
                <button type="button" onClick={() => table.selectAllFiltered()} className="ml-2 text-sm text-primary hover:underline">
                  Select all {table.filteredCount}
                </button>
              )}
              <button type="button" onClick={() => table.clearSelection()} className="ml-2 text-sm text-muted hover:underline">Deselect all</button>
            </span>
            <span className="flex gap-2">
              <button type="button" onClick={handleExport} className="rounded-input border border-border bg-surface px-3 py-1.5 text-sm hover:bg-[var(--color-background)]">
                Export
              </button>
              <button type="button" onClick={() => handleDelete(Array.from(table.selectedIds))} className="rounded-input border border-[var(--color-danger)]/50 px-3 py-1.5 text-sm text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10">
                Delete
              </button>
            </span>
          </div>
        ) : (
          <FilterBar
            searchPlaceholder="Search documents..."
            searchValue={String(table.filters.search ?? "")}
            onSearchChange={(v) => table.setFilter("search", v)}
            filters={filterBarFilters}
            onFilterChange={(k, v) => table.setFilter(k, v)}
            activeFilterCount={table.activeFilterCount}
            onClearAll={() => table.clearAllFilters()}
            resultsLabel={table.filteredCount === 0 ? "No documents match your filters." : `Showing ${table.filteredCount} document(s).`}
          />
        )}
      </div>

      <div className="mt-4 rounded-card border border-border bg-surface shadow-card overflow-hidden">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--color-background)] text-xs text-muted">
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
              <th className="px-4 py-3 font-medium">Document Name</th>
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Tax Year</th>
              <th className="px-4 py-3 font-medium">Uploaded By</th>
              <th className="px-4 py-3 font-medium">Uploaded At</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Confidence</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {table.filteredCount === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-12 text-center text-muted">
                  No documents match your filters. Try clearing filters or search.
                </td>
              </tr>
            ) : (
              table.rows.map((doc, idx) => (
                <tr
                  key={doc.id}
                  className={`${idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"} ${table.isSelected(doc.id) ? "bg-primary/10" : ""}`}
                >
                  <td className="w-12 px-2 py-3">
                    <input
                      type="checkbox"
                      checked={table.isSelected(doc.id)}
                      onChange={() => table.toggleSelect(doc.id)}
                      className="rounded border-border"
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{doc.name}</td>
                  <td className="px-4 py-3 text-muted">{doc.client}</td>
                  <td className="px-4 py-3 text-muted">{doc.type}</td>
                  <td className="px-4 py-3 text-muted">{doc.taxYear}</td>
                  <td className="px-4 py-3 text-muted">{doc.uploadedBy}</td>
                  <td className="px-4 py-3 text-muted">{doc.uploadedAt}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={doc.status as DocStatus} />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{doc.confidence ? `${doc.confidence}%` : "—"}</td>
                  <td className="px-4 py-3 text-right">
                    {actioningIds.has(doc.id) ? (
                      <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    ) : (
                      <span className="inline-flex gap-1">
                        <Link href={`/documents/${doc.id}`} className="rounded border border-border bg-background px-2 py-1 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">View</Link>
                        <button type="button" onClick={() => handleApprove(doc.id)} className="rounded border border-border bg-background px-2 py-1 text-xs text-muted hover:bg-[var(--color-background)]">Approve</button>
                        <button type="button" onClick={() => handleDelete([doc.id])} className="rounded border border-[var(--color-danger)]/50 px-2 py-1 text-xs text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10">Delete</button>
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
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

      <DocumentUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUploadComplete={handleUploadComplete}
        context="global"
      />

      <ConfirmModal
        isOpen={confirmDelete.open}
        onClose={() => setConfirmDelete({ open: false, ids: [], names: [] })}
        onConfirm={confirmDeleteRun}
        title="Delete documents?"
        message={`This will permanently remove ${confirmDelete.ids.length} document(s): ${confirmDelete.names.slice(0, 2).join(", ")}${confirmDelete.names.length > 2 ? ` and ${confirmDelete.names.length - 2} more.` : "."}`}
        confirmLabel="Delete"
        confirmStyle="danger"
        typedConfirmation="DELETE"
      />
    </div>
  );
}
