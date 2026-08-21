"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import {
  MOCK_ENTITIES_REGISTRY,
  buildEntityTree,
  type MockEntity,
  type TreeNode,
} from "@/mock/mockEntities";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { useToast } from "@/components/Toast";
import { useTeam } from "@/context/TeamContext";
import { deepClone } from "@/mock/mockApi";

const TYPE_OPTIONS = [
  { value: "", label: "All" },
  { value: "Holdco", label: "Holdco" },
  { value: "Trust", label: "Trust" },
  { value: "LP", label: "LP" },
  { value: "LLC", label: "LLC" },
  { value: "Foundation", label: "Foundation" },
  { value: "Personal", label: "Personal" },
];

const JURISDICTION_OPTIONS = [
  { value: "", label: "All" },
  { value: "Ontario", label: "Ontario" },
  { value: "Federal", label: "Federal" },
  { value: "Delaware", label: "Delaware" },
  { value: "Mexico", label: "Mexico" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
  { value: "Dissolved", label: "Dissolved" },
];

const ENTITY_TYPE_COLORS: Record<string, string> = {
  Holdco: "bg-indigo-100 text-indigo-800",
  Trust: "bg-violet-100 text-violet-800",
  LP: "bg-sky-100 text-sky-800",
  LLC: "bg-amber-100 text-amber-800",
  Foundation: "bg-emerald-100 text-emerald-800",
  Personal: "bg-slate-100 text-slate-700",
};

function formatCAD(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n.toLocaleString()}`;
}

function TreeCard({
  node,
  level,
  isExpanded,
  onToggle,
  totalNetWorth,
  expandedIds,
  setExpandedIds,
}: {
  node: TreeNode;
  level: number;
  isExpanded: boolean;
  onToggle: () => void;
  totalNetWorth: number;
  expandedIds: Set<string>;
  setExpandedIds: React.Dispatch<React.SetStateAction<Set<string>>>;
}) {
  const hasChildren = node.children.length > 0;
  const typeColor = ENTITY_TYPE_COLORS[node.type] ?? "bg-gray-100 text-gray-800";

  const toggleChild = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (node.id === "root") {
    return (
      <div className="space-y-1">
        <div
          className="inline-flex min-w-[140px] flex-wrap items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 shadow-sm"
          style={{ marginLeft: 0 }}
        >
          <span className="font-semibold text-[13px] text-[var(--color-sidebar)]">{node.name}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeColor}`}>
            {node.type}
          </span>
        </div>
        {node.children.map((child) => (
          <TreeCard
            key={child.id}
            node={child}
            level={level + 1}
            isExpanded={expandedIds.has(child.id)}
            onToggle={() => toggleChild(child.id)}
            totalNetWorth={totalNetWorth}
            expandedIds={expandedIds}
            setExpandedIds={setExpandedIds}
          />
        ))}
      </div>
    );
  }

  const entity = node.entity;

  return (
    <div className="relative" style={{ marginLeft: level * 24 }}>
      <div className="flex items-start gap-2">
        {level > 0 && (
          <div
            className="absolute left-0 top-0 h-full w-px bg-[#E2E0DB]"
            style={{ left: -12, top: 20, height: "calc(100% - 8px)" }}
          />
        )}
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            {hasChildren ? (
              <button
                type="button"
                onClick={onToggle}
                className="rounded p-0.5 text-muted hover:bg-[var(--color-background)]"
                aria-label={isExpanded ? "Collapse" : "Expand"}
              >
                {isExpanded ? "▾" : "▸"}
              </button>
            ) : (
              <span className="w-4" />
            )}
            <div className="inline-flex min-w-[140px] flex-wrap items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 shadow-sm">
              <span className="font-semibold text-[13px] text-[var(--color-sidebar)]">
                {node.name}
              </span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeColor}`}>
                {node.type}
              </span>
              {entity && (
                <span className="ml-auto font-mono text-xs text-muted">
                  {formatCAD(entity.netAssets)}
                </span>
              )}
              {entity && entity.jurisdiction !== "—" && (
                <span className="text-xs text-muted">
                  {entity.jurisdiction.split(",")[0]}
                </span>
              )}
              <Link
                href={`/family/entities?id=${node.id}`}
                className="text-xs font-medium text-primary hover:underline"
              >
                View
              </Link>
            </div>
            {entity && node.ownershipPercent != null && (
              <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-mono text-muted shadow-sm">
                {node.ownershipPercent}%
              </span>
            )}
          </div>
          {hasChildren && isExpanded && (
            <div className="mt-1 space-y-1">
              {node.children.map((child) => (
                <TreeCard
                  key={child.id}
                  node={child}
                  level={0}
                  isExpanded={expandedIds.has(child.id)}
                  onToggle={() => toggleChild(child.id)}
                  totalNetWorth={totalNetWorth}
                  expandedIds={expandedIds}
                  setExpandedIds={setExpandedIds}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TreeView({
  entities,
  expandedIds,
  setExpandedIds,
}: {
  entities: MockEntity[];
  expandedIds: Set<string>;
  setExpandedIds: React.Dispatch<React.SetStateAction<Set<string>>>;
}) {
  const tree = useMemo(() => buildEntityTree(entities), [entities]);
  const totalNetWorth = useMemo(
    () => entities.reduce((s, e) => s + e.netAssets, 0),
    [entities]
  );

  const toggle = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="rounded-card border border-border bg-surface p-6 shadow-card">
      <div className="mb-4 flex justify-end gap-2 text-xs text-muted">
        {Object.entries(ENTITY_TYPE_COLORS).map(([type, cls]) => (
          <span key={type} className="flex items-center gap-1">
            <span className={`h-2 w-2 rounded-full ${cls.split(" ")[0]}`} />
            {type}
          </span>
        ))}
      </div>
      <div className="space-y-1">
        <TreeCard
          node={tree}
          level={0}
          isExpanded={true}
          onToggle={() => {}}
          totalNetWorth={totalNetWorth}
          expandedIds={expandedIds}
          setExpandedIds={setExpandedIds}
        />
      </div>
    </div>
  );
}

type AddEntityForm = {
  name: string;
  type: string;
  subType: string;
  jurisdiction: string;
  taxResidency: string;
  incorporationDate: string;
  currency: string;
  parentId: string;
  ownershipPercent: string;
  registrationNumber: string;
  fiscalYearEnd: string;
  accountant: string;
  notes: string;
};

const emptyForm: AddEntityForm = {
  name: "",
  type: "Holdco",
  subType: "",
  jurisdiction: "Ontario, Canada",
  taxResidency: "Canada",
  incorporationDate: "",
  currency: "CAD",
  parentId: "",
  ownershipPercent: "100",
  registrationNumber: "",
  fiscalYearEnd: "Dec 31",
  accountant: "",
  notes: "",
};

export default function EntityRegistryPage() {
  const { show: showToast } = useToast();
  const { users } = useTeam();
  const [entities, setEntities] = useState<MockEntity[]>(() =>
    deepClone(MOCK_ENTITIES_REGISTRY)
  );
  const [viewMode, setViewMode] = useState<"tree" | "list">("tree");
  const [addPanelOpen, setAddPanelOpen] = useState(false);
  const [form, setForm] = useState<AddEntityForm>(emptyForm);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(["ent_001", "ent_002", "ent_003"]));

  const filterConfig = useMemo(
    () => ({
      search: {
        type: "search" as const,
        fields: ["name", "jurisdiction"],
        searchType: "fuzzy" as const,
      },
      type: { field: "type", type: "exact" as const },
      jurisdiction: {
        field: "jurisdiction",
        type: "exact" as const,
        predicate: (row: MockEntity, value: unknown) =>
          !value || row.jurisdiction.includes(String(value)),
      },
      status: { field: "status", type: "exact" as const },
    }),
    []
  );

  const table = useTableState<MockEntity & Record<string, unknown>>(
    entities as (MockEntity & Record<string, unknown>)[],
    filterConfig,
    {
      initialSortKey: "name",
      initialSortDir: "asc",
      initialPageSize: 10,
      urlKeyPrefix: "family-entities",
    }
  );

  const filterBarFilters = useMemo(
    () => [
      {
        key: "type",
        label: "Type",
        value: String(table.filters.type ?? ""),
        options: TYPE_OPTIONS,
        placeholder: "Type",
      },
      {
        key: "jurisdiction",
        label: "Jurisdiction",
        value: String(table.filters.jurisdiction ?? ""),
        options: JURISDICTION_OPTIONS,
        placeholder: "Jurisdiction",
      },
      {
        key: "status",
        label: "Status",
        value: String(table.filters.status ?? ""),
        options: STATUS_OPTIONS,
        placeholder: "Status",
      },
    ],
    [table.filters]
  );

  const headerCheckRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (headerCheckRef.current)
      headerCheckRef.current.indeterminate = table.isPartialSelected;
  }, [table.isPartialSelected]);

  const handleSaveEntity = () => {
    const accountantName = form.accountant || users[0]?.name || "Priya Menon";
    const newEntity: MockEntity = {
      id: `ent_${Date.now()}`,
      name: form.name || "New Entity",
      shortName: (form.name || "New").slice(0, 12),
      type: (form.type as MockEntity["type"]) || "Holdco",
      subType: form.subType || "—",
      jurisdiction: form.jurisdiction || "Ontario, Canada",
      incorporationDate: form.incorporationDate || "—",
      taxResidency: form.taxResidency || "Canada",
      currency: form.currency || "CAD",
      ownershipStructure: "—",
      netAssets: 0,
      cashBalance: 0,
      ytdReturn: null,
      openItems: 0,
      status: "Active",
      fiscalYearEnd: form.fiscalYearEnd || "Dec 31",
      registrationNumber: form.registrationNumber || "—",
      bankAccounts: 0,
      custodians: [],
      children: [],
      parentId: form.parentId || null,
      accountant: accountantName,
      notes: form.notes || "",
    };
    setEntities((prev) => [...prev, newEntity]);
    setForm(emptyForm);
    setAddPanelOpen(false);
    showToast("success", "Entity added successfully");
  };

  const jurisdictions = useMemo(
    () =>
      Array.from(
        new Set(entities.map((e) => e.jurisdiction.split(",")[0].trim()))
      ).sort(),
    [entities]
  );
  const totalNetWorth = useMemo(
    () => entities.reduce((s, e) => s + e.netAssets, 0),
    [entities]
  );

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
            Entity Registry
          </h1>
          <p className="mt-1 text-sm text-muted">
            {entities.length} entities · {jurisdictions.length} jurisdictions · CAD $
            {(totalNetWorth / 1_000_000).toFixed(1)}M consolidated
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddPanelOpen(true)}
          className="rounded-lg border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
        >
          + Add Entity
        </button>
      </div>

      <div className="mt-4 flex gap-2 border-b border-border">
        <button
          type="button"
          onClick={() => setViewMode("tree")}
          className={`border-b-2 px-3 py-2 text-sm font-medium ${
            viewMode === "tree"
              ? "border-primary text-primary"
              : "border-transparent text-muted hover:text-[var(--color-sidebar)]"
          }`}
        >
          Tree View
        </button>
        <button
          type="button"
          onClick={() => setViewMode("list")}
          className={`border-b-2 px-3 py-2 text-sm font-medium ${
            viewMode === "list"
              ? "border-primary text-primary"
              : "border-transparent text-muted hover:text-[var(--color-sidebar)]"
          }`}
        >
          List View
        </button>
      </div>

      {viewMode === "tree" && (
        <div className="mt-6">
          <TreeView
            entities={entities}
            expandedIds={expandedIds}
            setExpandedIds={setExpandedIds}
          />
        </div>
      )}

      {viewMode === "list" && (
        <>
          <div className="mt-6">
            <FilterBar
              searchPlaceholder="Search entities..."
              searchValue={String(table.filters.search ?? "")}
              onSearchChange={(v) => table.setFilter("search", v)}
              filters={filterBarFilters}
              onFilterChange={(k, v) => table.setFilter(k, v)}
              activeFilterCount={table.activeFilterCount}
              onClearAll={() => table.clearAllFilters()}
              resultsLabel={
                table.filteredCount === 0
                  ? "No entities match your filters."
                  : `Showing ${table.filteredCount} entity(ies).`
              }
            />
          </div>
          <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Entity Name</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Jurisdiction</th>
                    <th className="px-4 py-3 font-medium">Tax Residency</th>
                    <th className="px-4 py-3 text-right font-medium">Net Assets</th>
                    <th className="px-4 py-3 text-right font-medium">Cash Balance</th>
                    <th className="px-4 py-3 text-right font-medium">YTD Return</th>
                    <th className="px-4 py-3 font-medium">Accounts</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {table.filteredCount === 0 ? (
                    <tr>
                      <td
                        colSpan={10}
                        className="px-4 py-12 text-center text-muted"
                      >
                        No entities match your filters.
                      </td>
                    </tr>
                  ) : (
                    table.rows.map((row, idx) => (
                      <tr
                        key={row.id}
                        className={
                          idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"
                        }
                      >
                        <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">
                          {row.name}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                              ENTITY_TYPE_COLORS[row.type] ?? "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {row.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {row.jurisdiction}
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {row.taxResidency}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-[var(--color-sidebar)]">
                          {formatCAD(row.netAssets)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-muted">
                          {formatCAD(row.cashBalance)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-muted">
                          {row.ytdReturn != null ? `+${row.ytdReturn}%` : "—"}
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {row.bankAccounts}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-[var(--color-success)]/20 px-2 py-0.5 text-xs font-medium text-[var(--color-success)]">
                            {row.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="inline-flex gap-1">
                            <Link
                              href={`/family/entities?id=${row.id}`}
                              className="text-xs font-medium text-primary hover:underline"
                            >
                              View
                            </Link>
                            <button
                              type="button"
                              className="text-xs text-muted hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="text-xs text-muted hover:underline"
                            >
                              Open Ledger
                            </button>
                            <button
                              type="button"
                              className="text-xs text-muted hover:underline"
                            >
                              Archive
                            </button>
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
        </>
      )}

      <SlideOverPanel
        open={addPanelOpen}
        onClose={() => setAddPanelOpen(false)}
        title="Add Entity"
        width="narrow"
      >
        <div className="flex flex-1 flex-col overflow-y-auto px-6 py-4">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted">
                Entity Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="e.g. Hartwell Holdings Inc."
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">
                Entity Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {TYPE_OPTIONS.filter((o) => o.value).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">
                Sub-type
              </label>
              <input
                type="text"
                value={form.subType}
                onChange={(e) =>
                  setForm((f) => ({ ...f, subType: e.target.value }))
                }
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="e.g. Private Corporation"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">
                Jurisdiction
              </label>
              <select
                value={form.jurisdiction}
                onChange={(e) =>
                  setForm((f) => ({ ...f, jurisdiction: e.target.value }))
                }
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option>Ontario, Canada</option>
                <option>Federal, Canada</option>
                <option>BC, Canada</option>
                <option>Alberta, Canada</option>
                <option>Delaware, USA</option>
                <option>Cayman Islands</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">
                Tax Residency
              </label>
              <select
                value={form.taxResidency}
                onChange={(e) =>
                  setForm((f) => ({ ...f, taxResidency: e.target.value }))
                }
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option>Canada</option>
                <option>USA</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">
                Incorporation Date
              </label>
              <input
                type="date"
                value={form.incorporationDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, incorporationDate: e.target.value }))
                }
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">
                Functional Currency
              </label>
              <select
                value={form.currency}
                onChange={(e) =>
                  setForm((f) => ({ ...f, currency: e.target.value }))
                }
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option>CAD</option>
                <option>USD</option>
                <option>EUR</option>
                <option>GBP</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">
                Parent Entity
              </label>
              <select
                value={form.parentId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, parentId: e.target.value }))
                }
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">None</option>
                {entities.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">
                Ownership %
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.ownershipPercent}
                onChange={(e) =>
                  setForm((f) => ({ ...f, ownershipPercent: e.target.value }))
                }
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">
                Registration Number
              </label>
              <input
                type="text"
                value={form.registrationNumber}
                onChange={(e) =>
                  setForm((f) => ({ ...f, registrationNumber: e.target.value }))
                }
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">
                Fiscal Year End
              </label>
              <select
                value={form.fiscalYearEnd}
                onChange={(e) =>
                  setForm((f) => ({ ...f, fiscalYearEnd: e.target.value }))
                }
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option>Dec 31</option>
                <option>Mar 31</option>
                <option>Jun 30</option>
                <option>Sep 30</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">
                Assigned Accountant
              </label>
              <select
                value={form.accountant}
                onChange={(e) =>
                  setForm((f) => ({ ...f, accountant: e.target.value }))
                }
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select</option>
                {users.map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name}
                  </option>
                ))}
                <option value="Priya Menon">Priya Menon</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted">
                Notes
              </label>
              <textarea
                value={form.notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
                rows={3}
                className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Optional notes"
              />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-border px-6 py-4">
          <button
            type="button"
            onClick={() => setAddPanelOpen(false)}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted hover:bg-[var(--color-background)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveEntity}
            className="rounded-lg border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
          >
            Save Entity
          </button>
        </div>
      </SlideOverPanel>
    </div>
  );
}
