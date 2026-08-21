"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRole } from "@/context/RoleContext";
import { AIAssistantCard } from "@/components/AIAssistantCard";
import { StatusBadge } from "@/components/StatusBadge";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { useToast } from "@/components/Toast";
import {
  MOCK_ENGAGEMENTS,
  MOCK_ENGAGEMENT_CLIENTS,
  MOCK_ENGAGEMENT_TEAM,
  getEngagementTypeStyle,
  type Engagement,
  type EngagementStatus,
} from "@/lib/mockEngagements";

const ENGAGEMENT_TYPES = [
  "Tax Prep (Individual)",
  "Tax Prep (Business)",
  "Bookkeeping",
  "Audit & Assurance",
  "Advisory / CFO Services",
  "Payroll Processing",
  "Wealth Management",
];
const TAX_YEARS = ["FY2024", "FY2023", "FY2022", "Ongoing"];
const FEE_TYPES = ["Fixed", "Monthly Retainer", "Hourly"];
const KANBAN_COLUMNS: EngagementStatus[] = ["Draft", "Active", "In Review", "Awaiting Sign-off", "Closed"];

function formatDueDate(d: string): string {
  const date = new Date(d);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function isOverdue(dueDate: string): boolean {
  return new Date(dueDate) < new Date();
}
function isDueWithin14Days(dueDate: string): boolean {
  const due = new Date(dueDate);
  const now = new Date();
  const diff = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return diff >= 0 && diff <= 14;
}
function formatFee(e: Engagement): string {
  return e.feeType === "Monthly Retainer" ? `$${e.fee.toLocaleString()}/mo` : `$${e.fee.toLocaleString()}`;
}

export default function EngagementsPage() {
  const router = useRouter();
  const { role } = useRole();
  const { show } = useToast();

  const [panelOpen, setPanelOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [search, setSearch] = useState("");
  const [clientFilter, setClientFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [taxYearFilter, setTaxYearFilter] = useState("");
  const [tenantFilter, setTenantFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<keyof Engagement | "dueDate" | "fee">("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);

  // New engagement form state
  const [newName, setNewName] = useState("");
  const [newClientId, setNewClientId] = useState("");
  const [newType, setNewType] = useState("");
  const [newTaxYear, setNewTaxYear] = useState("FY2024");
  const [newAssignedId, setNewAssignedId] = useState("");
  const [newStartDate, setNewStartDate] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [newFee, setNewFee] = useState("");
  const [newFeeType, setNewFeeType] = useState<"Fixed" | "Monthly Retainer" | "Hourly">("Fixed");
  const [newScopeNotes, setNewScopeNotes] = useState("");
  const [newStatus, setNewStatus] = useState<"Draft" | "Active">("Draft");
  const [autoFillBanner, setAutoFillBanner] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const engagements = useMemo(() => {
    let list = [...MOCK_ENGAGEMENTS];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.clientName.toLowerCase().includes(q) ||
          e.assignedTo.name.toLowerCase().includes(q)
      );
    }
    if (clientFilter) list = list.filter((e) => e.clientId === clientFilter);
    if (typeFilter) list = list.filter((e) => e.type === typeFilter);
    if (statusFilter) list = list.filter((e) => e.status === statusFilter);
    if (taxYearFilter) list = list.filter((e) => e.taxYear === taxYearFilter);
    return list;
  }, [search, clientFilter, typeFilter, statusFilter, taxYearFilter]);

  const sorted = useMemo(() => {
    return [...engagements].sort((a, b) => {
      let av: string | number;
      let bv: string | number;
      if (sortKey === "dueDate") {
        av = a.dueDate;
        bv = b.dueDate;
      } else if (sortKey === "fee") {
        av = a.fee;
        bv = b.fee;
      } else {
        const rawA = a[sortKey as keyof Engagement];
        const rawB = b[sortKey as keyof Engagement];
        av = typeof rawA === "object" || typeof rawA === "boolean" ? String(rawA) : (rawA as string | number);
        bv = typeof rawB === "object" || typeof rawB === "boolean" ? String(rawB) : (rawB as string | number);
      }
      if (typeof av === "number" && typeof bv === "number") return sortDir === "asc" ? av - bv : bv - av;
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [engagements, sortKey, sortDir]);

  const toggleSort = (key: keyof Engagement | "dueDate" | "fee") => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const toggleSelectAll = () => {
    if (selectedIds.size === sorted.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(sorted.map((e) => e.id)));
  };

  const handleCreateEngagement = () => {
    if (!newName.trim() || !newClientId || !newDueDate) return;
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setPanelOpen(false);
      resetNewForm();
      show("success", "Engagement created successfully");
      router.push("/engagements");
    }, 1000);
  };

  const resetNewForm = () => {
    setNewName("");
    setNewClientId("");
    setNewType("");
    setNewTaxYear("FY2024");
    setNewAssignedId("");
    setNewStartDate("");
    setNewDueDate("");
    setNewFee("");
    setNewFeeType("Fixed");
    setNewScopeNotes("");
    setNewStatus("Draft");
    setAutoFillBanner(false);
  };

  const handleAutoFill = () => {
    setAutoFillBanner(false);
    setTimeout(() => {
      setNewName("FY2024 Business Tax Return");
      setNewClientId("c1");
      setNewType("Tax Prep (Business)");
      setNewTaxYear("FY2024");
      setNewAssignedId("u2");
      setNewStartDate("2024-10-01");
      setNewDueDate("2025-03-15");
      setNewFee("3200");
      setNewFeeType("Fixed");
      setNewScopeNotes("Full business tax return preparation and filing.");
      setNewStatus("Draft");
      setAutoFillBanner(true);
    }, 800);
  };

  const canCreate = role !== "PLATFORM_ADMIN";
  const canDelete = role === "FIRM_OWNER" || role === "FAMILY_OFFICE_OWNER";
  const showRevenueStats = role === "FIRM_OWNER" || role === "FAMILY_OFFICE_OWNER" || role === "PLATFORM_ADMIN";

  useEffect(() => {
    if (role === "CLIENT_VIEWER") router.replace("/portal");
  }, [role, router]);

  if (role === "CLIENT_VIEWER") return null;

  const stats = [
    { label: "Total Active", value: 8, accent: "text-[var(--color-primary)]", trend: "↑2 from last month" },
    { label: "In Review", value: 3, accent: "text-[var(--color-warning)]", trend: "—" },
    { label: "Awaiting Sign-off", value: 2, accent: "text-[var(--color-secondary)]", trend: "—" },
    { label: "Closed (MTD)", value: 4, accent: "text-[var(--color-success)]", trend: "↑1" },
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <h1 className="font-display text-3xl font-semibold text-[var(--color-sidebar)]">Engagements</h1>
      <p className="mt-1 text-sm text-muted">Manage client engagements, track progress, and automate deliverables.</p>

      <AIAssistantCard
        greeting="✨ You have 2 engagements due this month, James."
        placeholder="+ Ask about engagements..."
        pills={["Overdue", "Needs Signature", "Tax Season", "New Engagement"]}
      />

      {showRevenueStats && (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-card border border-border bg-surface p-4 shadow-card">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">{s.label}</p>
              <p className={`mt-1 font-display text-2xl font-semibold ${s.accent}`}>{s.value}</p>
              <p className="mt-0.5 text-xs text-muted">{s.trend}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {role === "PLATFORM_ADMIN" && (
            <select value={tenantFilter} onChange={(e) => setTenantFilter(e.target.value)} className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-44">
              <option value="">All Tenants</option>
              <option value="tenant_001">Hartwell CPA</option>
              <option value="tenant_002">Acme Accounting</option>
            </select>
          )}
          <input
            type="search"
            placeholder="Search engagements..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-56 placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <select
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
            className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-44"
          >
            <option value="">All Clients</option>
            {MOCK_ENGAGEMENT_CLIENTS.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-40"
          >
            <option value="">All Types</option>
            {ENGAGEMENT_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-44"
          >
            <option value="">All Status</option>
            {KANBAN_COLUMNS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={taxYearFilter}
            onChange={(e) => setTaxYearFilter(e.target.value)}
            className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-28"
          >
            <option value="">All</option>
            {TAX_YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex rounded-lg border border-border bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${viewMode === "list" ? "bg-primary text-white" : "text-muted hover:bg-[var(--color-background)]"}`}
            >
              ≡ List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${viewMode === "kanban" ? "bg-primary text-white" : "text-muted hover:bg-[var(--color-background)]"}`}
            >
              ⊞ Kanban
            </button>
          </span>
          {canCreate && (
            <button
              type="button"
              onClick={() => setPanelOpen(true)}
              className="rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              + New Engagement
            </button>
          )}
        </div>
      </div>

      {selectedIds.size > 0 && (
        <div className="mt-4 flex items-center gap-3 rounded-lg border border-border bg-[var(--color-background)] px-4 py-2">
          <span className="text-sm text-muted">{selectedIds.size} selected</span>
          <button type="button" className="text-sm font-medium text-[var(--color-sidebar)] hover:underline">Assign To ▾</button>
          <button type="button" className="text-sm font-medium text-muted hover:underline">Change Status ▾</button>
          <button type="button" className="text-sm text-muted hover:underline">Export</button>
          <button type="button" className="text-sm text-muted hover:underline">Archive</button>
        </div>
      )}

      {viewMode === "list" && (
        <div className="mt-6 rounded-card border border-border bg-surface shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input type="checkbox" checked={selectedIds.size === sorted.length && sorted.length > 0} onChange={toggleSelectAll} className="rounded border-border" />
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <button type="button" onClick={() => toggleSort("name")} className="inline-flex items-center gap-1 hover:text-[var(--color-sidebar)]">
                      Engagement Name {sortKey === "name" && (sortDir === "asc" ? "↑" : "↓")}
                    </button>
                  </th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Assigned To</th>
                  <th className="px-4 py-3 font-medium">
                    <button type="button" onClick={() => toggleSort("dueDate")} className="inline-flex items-center gap-1 hover:text-[var(--color-sidebar)]">
                      Due Date {sortKey === "dueDate" && (sortDir === "asc" ? "↑" : "↓")}
                    </button>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <button type="button" onClick={() => toggleSort("fee")} className="inline-flex items-center gap-1 hover:text-[var(--color-sidebar)]">
                      Fee {sortKey === "fee" && (sortDir === "asc" ? "↑" : "↓")}
                    </button>
                  </th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Progress</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {sorted.map((e, idx) => (
                  <tr
                    key={e.id}
                    className={`group ${idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"} hover:bg-[var(--color-background)]`}
                  >
                    <td className="w-10 px-4 py-3">
                      <input type="checkbox" checked={selectedIds.has(e.id)} onChange={() => toggleSelect(e.id)} className="rounded border-border" />
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/engagements/${e.id}`} className="font-medium text-primary hover:underline">
                        {e.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {e.clientName} <span className="text-xs rounded-badge bg-[var(--color-background)] px-1.5 py-0.5">{e.clientEntity}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-badge px-2 py-0.5 text-xs font-medium ${getEngagementTypeStyle(e.type)}`}>{e.type}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">{e.assignedTo.initials}</span>
                        {e.assignedTo.name}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={isOverdue(e.dueDate) ? "text-[var(--color-danger)]" : isDueWithin14Days(e.dueDate) ? "text-[var(--color-warning)]" : "text-muted"}>
                        {isOverdue(e.dueDate) && "⚠ "}
                        {formatDueDate(e.dueDate)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs">{formatFee(e)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={e.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="w-[120px]">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-border)]">
                          <div className="h-full rounded-full bg-[var(--color-secondary)]" style={{ width: `${e.progress}%` }} />
                        </div>
                        <p className="mt-0.5 text-xs text-muted">{e.tasksCompleted} of {e.tasksTotal} tasks</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1">
                        <Link href={`/engagements/${e.id}`} className="rounded-input border border-border bg-background px-2 py-1 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">View</Link>
                        {canCreate && <button type="button" className="rounded-input border border-border bg-background px-2 py-1 text-xs text-muted hover:bg-[var(--color-background)]">Edit</button>}
                        <div className="relative">
                          <button type="button" onClick={() => setActionMenuId(actionMenuId === e.id ? null : e.id)} className="rounded p-1 text-muted hover:bg-[var(--color-background)]">⋯</button>
                          {actionMenuId === e.id && (
                            <div className="absolute right-0 top-full z-10 mt-1 w-40 rounded border border-border bg-surface py-1 shadow">
                              <button type="button" className="block w-full px-3 py-1.5 text-left text-xs hover:bg-[var(--color-background)]">Duplicate</button>
                              <button type="button" className="block w-full px-3 py-1.5 text-left text-xs hover:bg-[var(--color-background)]">Archive</button>
                              {canDelete && <button type="button" className="block w-full px-3 py-1.5 text-left text-xs text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10">Delete</button>}
                            </div>
                          )}
                        </div>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted">
            <span>Showing {sorted.length} of {sorted.length}</span>
            <div className="flex gap-2">
              <button type="button" disabled className="rounded-input border border-border px-2 py-1 disabled:opacity-50">Previous</button>
              <button type="button" disabled className="rounded-input border border-border px-2 py-1 disabled:opacity-50">Next</button>
            </div>
          </div>
        </div>
      )}

      {viewMode === "kanban" && (
        <div className="mt-6 flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLUMNS.map((status) => {
            const cards = sorted.filter((e) => e.status === status);
            const bgTint = status === "Draft" ? "bg-[var(--color-muted)]/5" : status === "Active" ? "bg-[var(--color-primary)]/5" : status === "In Review" ? "bg-[var(--color-warning)]/5" : status === "Awaiting Sign-off" ? "bg-[var(--color-secondary)]/5" : "bg-[var(--color-success)]/5";
            return (
              <div key={status} className={`min-w-[280px] shrink-0 rounded-card border border-border ${bgTint} p-3`}>
                <h3 className="text-sm font-medium text-[var(--color-sidebar)] mb-2">{status} {cards.length}</h3>
                <div className="space-y-3">
                  {cards.map((e) => (
                    <div
                      key={e.id}
                      className="rounded-lg border border-border bg-surface p-3 shadow-card hover:shadow-md transition-shadow cursor-pointer"
                      title="Drag-and-drop coming soon"
                    >
                      <Link href={`/engagements/${e.id}`} className="font-medium text-sm text-[var(--color-sidebar)] hover:underline block">{e.name}</Link>
                      <p className="mt-0.5 text-xs text-muted">{e.clientName}</p>
                      <span className={`mt-1 inline-block rounded-badge px-2 py-0.5 text-xs font-medium ${getEngagementTypeStyle(e.type)}`}>{e.type}</span>
                      <div className="mt-2 flex items-center gap-2 text-xs text-muted">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-[10px] font-medium text-primary">{e.assignedTo.initials}</span>
                        {e.assignedTo.name}
                      </div>
                      <p className={`mt-1 text-xs ${isOverdue(e.dueDate) ? "text-[var(--color-danger)]" : isDueWithin14Days(e.dueDate) ? "text-[var(--color-warning)]" : "text-muted"}`}>
                        Due {formatDueDate(e.dueDate)}
                      </p>
                      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--color-border)]">
                        <div className="h-full rounded-full bg-[var(--color-secondary)]" style={{ width: `${e.progress}%` }} />
                      </div>
                      <p className="mt-2 text-right font-mono text-xs text-muted">{formatFee(e)}</p>
                      <Link href={`/engagements/${e.id}`} className="mt-2 block text-center rounded border border-border py-1 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">View</Link>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <SlideOverPanel open={panelOpen} onClose={() => setPanelOpen(false)} title="New Engagement" width="narrow">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Engagement Name *</label>
            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. FY2024 Business Tax Return" className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Client *</label>
            <select value={newClientId} onChange={(e) => setNewClientId(e.target.value)} className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="">Select client</option>
              {MOCK_ENGAGEMENT_CLIENTS.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Engagement Type *</label>
            <select value={newType} onChange={(e) => setNewType(e.target.value)} className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="">Select type</option>
              {ENGAGEMENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Tax / Fiscal Year</label>
            <select value={newTaxYear} onChange={(e) => setNewTaxYear(e.target.value)} className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
              {TAX_YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Assigned To</label>
            <select value={newAssignedId} onChange={(e) => setNewAssignedId(e.target.value)} className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="">Select</option>
              {MOCK_ENGAGEMENT_TEAM.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1">Start Date</label>
              <input type="date" value={newStartDate} onChange={(e) => setNewStartDate(e.target.value)} className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">Due Date *</label>
              <input type="date" value={newDueDate} onChange={(e) => setNewDueDate(e.target.value)} className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Fee Amount</label>
            <div className="flex gap-2">
              <span className="flex items-center rounded-input border border-border bg-surface px-3 py-2 text-sm text-muted">$</span>
              <input type="number" value={newFee} onChange={(e) => setNewFee(e.target.value)} placeholder="0" className="flex-1 rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div className="mt-2 flex gap-2">
              {FEE_TYPES.map((ft) => (
                <button key={ft} type="button" onClick={() => setNewFeeType(ft as "Fixed" | "Monthly Retainer" | "Hourly")} className={`rounded-input border px-3 py-1.5 text-xs font-medium ${newFeeType === ft ? "border-primary bg-primary/10 text-primary" : "border-border text-muted hover:bg-[var(--color-background)]"}`}>{ft}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Scope Notes</label>
            <textarea value={newScopeNotes} onChange={(e) => setNewScopeNotes(e.target.value)} rows={3} placeholder="Describe the scope of work..." className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Status</label>
            <select value={newStatus} onChange={(e) => setNewStatus(e.target.value as "Draft" | "Active")} className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="Draft">Draft</option>
              <option value="Active">Active</option>
            </select>
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-xs font-medium text-muted mb-2">✨ Or describe this engagement to WyzerLens</p>
            <div className="flex gap-2">
              <input type="text" placeholder="e.g. Tax return for Brightside Logistics, due March 15, fee $3,200" className="flex-1 rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary" />
              <button type="button" onClick={handleAutoFill} className="rounded-input border border-[var(--color-secondary)] bg-surface px-3 py-2 text-sm font-medium text-[var(--color-secondary)] hover:bg-[var(--color-secondary)]/10">Auto-fill Form</button>
            </div>
            {autoFillBanner && <p className="mt-2 text-sm text-[var(--color-success)]">Form filled! Please review.</p>}
          </div>

          <div className="sticky bottom-0 border-t border-border pt-4 flex gap-3 bg-surface -mx-6 px-6 pb-2">
            <button type="button" onClick={() => setPanelOpen(false)} className="rounded-input border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">Cancel</button>
            <button type="button" className="rounded-input border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">Save as Draft</button>
            <button type="button" onClick={handleCreateEngagement} disabled={isSaving || !newName.trim() || !newClientId || !newDueDate} className="rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50">
              {isSaving ? "Creating…" : "Create Engagement"}
            </button>
          </div>
        </div>
      </SlideOverPanel>
    </div>
  );
}
