"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/components/Toast";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar, type FilterOption } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { deepClone } from "@/mock/mockApi";

type ClientStatus = "Active" | "Needs Review" | "Inactive";

type ClientRow = {
  id: string;
  clientName: string;
  entityType: string;
  industry: string;
  assignedAccountant: string;
  lastActivity: string;
  openTasks: number;
  status: ClientStatus;
};

const INITIAL_CLIENTS: ClientRow[] = [
  { id: "c1", clientName: "Brightside Logistics", entityType: "LLC", industry: "Transportation", assignedAccountant: "James Miller", lastActivity: "2 hours ago", openTasks: 1, status: "Active" },
  { id: "c2", clientName: "NovaTech Solutions", entityType: "C-Corp", industry: "SaaS", assignedAccountant: "Amelia Chen", lastActivity: "1 day ago", openTasks: 3, status: "Needs Review" },
  { id: "c3", clientName: "Harborview Clinic", entityType: "PC", industry: "Healthcare", assignedAccountant: "James Miller", lastActivity: "4 hours ago", openTasks: 0, status: "Active" },
  { id: "c4", clientName: "Summit Manufacturing", entityType: "S-Corp", industry: "Manufacturing", assignedAccountant: "Priya Rao", lastActivity: "3 days ago", openTasks: 2, status: "Active" },
  { id: "c5", clientName: "Evergreen Retail Co.", entityType: "LLC", industry: "Retail", assignedAccountant: "Marcus Lee", lastActivity: "1 week ago", openTasks: 1, status: "Inactive" },
];

const ENTITY_OPTIONS = ["LLC", "C-Corp", "S-Corp", "PC", "Partnership", "Sole Prop"];
const INDUSTRY_OPTIONS = ["Transportation", "SaaS", "Healthcare", "Manufacturing", "Retail", "Other"];
const ACCOUNTANTS = ["James Miller", "Amelia Chen", "Priya Rao", "Marcus Lee"];

const STATUS_OPTS: FilterOption[] = [{ value: "", label: "All" }, { value: "Active", label: "Active" }, { value: "Needs Review", label: "Needs Review" }, { value: "Inactive", label: "Inactive" }];
const INDUSTRY_OPTS: FilterOption[] = [{ value: "", label: "All" }, ...INDUSTRY_OPTIONS.map((i) => ({ value: i, label: i }))];
const ASSIGNED_OPTS: FilterOption[] = [{ value: "", label: "All" }, ...ACCOUNTANTS.map((a) => ({ value: a, label: a }))];

function exportClientsCSV(rows: ClientRow[], filename: string) {
  const headers = ["Client Name", "Entity", "Industry", "Assigned", "Last Activity", "Open Tasks", "Status"];
  const lines = [headers.join(",")];
  rows.forEach((r) => {
    lines.push([r.clientName, r.entityType, r.industry, r.assignedAccountant, r.lastActivity, String(r.openTasks), r.status].map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","));
  });
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

type AddClientForm = {
  fullName: string;
  businessName: string;
  entityType: string;
  industry: string;
  taxYearEnd: string;
  assignedAccountant: string;
  notes: string;
};

const emptyForm: AddClientForm = {
  fullName: "",
  businessName: "",
  entityType: "",
  industry: "",
  taxYearEnd: "",
  assignedAccountant: "",
  notes: "",
};

export default function ClientsPage() {
  const router = useRouter();
  const { show } = useToast();
  const [clients, setClients] = useState<ClientRow[]>(() => deepClone(INITIAL_CLIENTS));
  const [addPanelOpen, setAddPanelOpen] = useState(false);
  const [form, setForm] = useState<AddClientForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const filterConfig = useMemo(
    () => ({
      search: { type: "search" as const, fields: ["clientName", "industry"], searchType: "fuzzy" as const },
      status: { field: "status", type: "exact" as const },
      industry: { field: "industry", type: "exact" as const },
      assignedAccountant: { field: "assignedAccountant", type: "exact" as const },
    }),
    []
  );
  const table = useTableState<ClientRow>(clients, filterConfig, { initialSortKey: "clientName", initialSortDir: "asc", initialPageSize: 10, urlKeyPrefix: "clients" });

  const filterBarFilters = useMemo(
    () => [
      { key: "status", label: "Status", value: String(table.filters.status ?? ""), options: STATUS_OPTS, placeholder: "Status" },
      { key: "industry", label: "Industry", value: String(table.filters.industry ?? ""), options: INDUSTRY_OPTS, placeholder: "Industry" },
      { key: "assignedAccountant", label: "Assigned", value: String(table.filters.assignedAccountant ?? ""), options: ASSIGNED_OPTS, placeholder: "Assigned" },
    ],
    [table.filters]
  );

  const headerCheckRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (headerCheckRef.current) headerCheckRef.current.indeterminate = table.isPartialSelected;
  }, [table.isPartialSelected]);

  const handleExport = () => {
    const toExport = table.selectedIds.size > 0 ? table.rows.filter((r) => table.isSelected(r.id)) : table.rows;
    if (toExport.length === 0) {
      show("warning", "No rows to export");
      return;
    }
    exportClientsCSV(toExport, `clients_${new Date().toISOString().slice(0, 10)}.csv`);
    show("success", `Exported ${toExport.length} clients`);
    table.clearSelection();
  };

  const handleSaveClient = () => {
    setSaving(true);
    setTimeout(() => {
      const name = form.businessName.trim() || form.fullName.trim() || "New Client";
      const newClient: ClientRow = {
        id: `c${Date.now()}`,
        clientName: name,
        entityType: form.entityType || "LLC",
        industry: form.industry || "Other",
        assignedAccountant: form.assignedAccountant || ACCOUNTANTS[0],
        lastActivity: "Just now",
        openTasks: 0,
        status: "Active",
      };
      setClients((prev) => [newClient, ...prev]);
      setForm(emptyForm);
      setAddPanelOpen(false);
      setSaving(false);
      show("success", "Client added successfully");
    }, 600);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      {/* 1. Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
            Clients
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage clients and assignments. Data is mocked for this prototype.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddPanelOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-input bg-primary px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 shrink-0"
        >
          <span>+</span>
          Add Client
        </button>
      </div>

      {/* Filters or bulk bar */}
      <div className="mt-6">
        {table.selectedIds.size > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-primary/30 bg-primary/5 px-4 py-3">
            <span className="font-medium text-[var(--color-sidebar)]">
              {table.selectedIds.size} selected
              {table.filteredCount > table.rows.length && (
                <button type="button" onClick={() => table.selectAllFiltered()} className="ml-2 text-sm text-primary hover:underline">Select all {table.filteredCount}</button>
              )}
              <button type="button" onClick={() => table.clearSelection()} className="ml-2 text-sm text-muted hover:underline">Deselect all</button>
            </span>
            <button type="button" onClick={handleExport} className="rounded-input border border-border bg-surface px-3 py-1.5 text-sm hover:bg-[var(--color-background)]">Export</button>
          </div>
        ) : (
          <FilterBar
            searchPlaceholder="Search clients..."
            searchValue={String(table.filters.search ?? "")}
            onSearchChange={(v) => table.setFilter("search", v)}
            filters={filterBarFilters}
            onFilterChange={(k, v) => table.setFilter(k, v)}
            activeFilterCount={table.activeFilterCount}
            onClearAll={() => table.clearAllFilters()}
            resultsLabel={table.filteredCount === 0 ? "No clients match your filters." : `Showing ${table.filteredCount} client(s).`}
          />
        )}
      </div>

      {/* Clients table */}
      <div className="mt-4 rounded-card border border-border bg-surface shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="w-12 px-2 py-3">
                  <input ref={headerCheckRef} type="checkbox" checked={table.isAllSelected} onChange={() => table.toggleSelectAll()} className="rounded border-border" />
                </th>
                <th className="px-4 py-3 font-medium">Client Name</th>
                <th className="px-4 py-3 font-medium">Entity Type</th>
                <th className="px-4 py-3 font-medium">Industry</th>
                <th className="px-4 py-3 font-medium">Assigned Accountant</th>
                <th className="px-4 py-3 font-medium">Last Activity</th>
                <th className="px-4 py-3 font-medium">Open Tasks</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {table.filteredCount === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-muted">No clients match your filters.</td>
                </tr>
              ) : (
                table.rows.map((row, idx) => (
                  <tr key={row.id} className={`${idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"} ${table.isSelected(row.id) ? "bg-primary/10" : ""}`}>
                    <td className="w-12 px-2 py-3">
                      <input type="checkbox" checked={table.isSelected(row.id)} onChange={() => table.toggleSelect(row.id)} className="rounded border-border" />
                    </td>
                    <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">
                      <Link href={`/clients/${row.id}`} className="hover:underline">{row.clientName}</Link>
                    </td>
                    <td className="px-4 py-3 text-muted">{row.entityType}</td>
                    <td className="px-4 py-3 text-muted">{row.industry}</td>
                    <td className="px-4 py-3 text-muted">{row.assignedAccountant}</td>
                    <td className="px-4 py-3 text-muted">{row.lastActivity}</td>
                    <td className="px-4 py-3 text-muted">{row.openTasks}</td>
                    <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => router.push(`/clients/${row.id}`)} className="rounded-input border border-border bg-background px-2 py-1 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">View</button>
                        <button type="button" className="rounded-input border border-border bg-background px-2 py-1 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">Assign</button>
                        <button type="button" className="rounded-input border border-border bg-background px-2 py-1 text-xs font-medium text-muted hover:bg-[var(--color-background)]" aria-label="More">⋮</button>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {table.filteredCount > 0 && (
          <Pagination page={table.page} totalPages={table.totalPages} pageSize={table.pageSize} totalCount={table.filteredCount} onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />
        )}
      </div>

      {/* 5. Add Client slide-over */}
      <SlideOverPanel
        open={addPanelOpen}
        onClose={() => {
          setAddPanelOpen(false);
          setForm(emptyForm);
        }}
        title="Add Client"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSaveClient();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-[var(--color-sidebar)] mb-1">
              Full Name / Contact
            </label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              placeholder="Jane Smith"
              className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--color-sidebar)] mb-1">
              Business Name
            </label>
            <input
              type="text"
              value={form.businessName}
              onChange={(e) => setForm((f) => ({ ...f, businessName: e.target.value }))}
              placeholder="Acme Inc."
              className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--color-sidebar)] mb-1">
              Entity Type
            </label>
            <select
              value={form.entityType}
              onChange={(e) => setForm((f) => ({ ...f, entityType: e.target.value }))}
              className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm text-[var(--color-sidebar)] focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select...</option>
              {ENTITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--color-sidebar)] mb-1">
              Industry
            </label>
            <select
              value={form.industry}
              onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}
              className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm text-[var(--color-sidebar)] focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select...</option>
              {INDUSTRY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--color-sidebar)] mb-1">
              Tax Year End
            </label>
            <input
              type="text"
              value={form.taxYearEnd}
              onChange={(e) => setForm((f) => ({ ...f, taxYearEnd: e.target.value }))}
              placeholder="12/31"
              className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--color-sidebar)] mb-1">
              Assigned Accountant
            </label>
            <select
              value={form.assignedAccountant}
              onChange={(e) => setForm((f) => ({ ...f, assignedAccountant: e.target.value }))}
              className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm text-[var(--color-sidebar)] focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select...</option>
              {ACCOUNTANTS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--color-sidebar)] mb-1">
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Optional notes..."
              rows={3}
              className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setAddPanelOpen(false)}
              className="rounded-input border border-border bg-surface px-4 py-2 text-sm font-medium text-muted hover:bg-[var(--color-background)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save Client"}
            </button>
          </div>
        </form>
      </SlideOverPanel>
    </div>
  );
}
