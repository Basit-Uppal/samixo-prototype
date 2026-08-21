"use client";

import { useState, useMemo } from "react";
import {
  MOCK_VENDORS,
  MOCK_YEAR_END_FILINGS,
  getMockPaymentHistory,
  type Vendor,
  type TaxIdStatus,
} from "@/mock/mockVendors";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Modal } from "@/components/Modal";
import { FamilyEmptyState } from "@/components/FamilyEmptyState";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function getTaxIdStatusClass(s: TaxIdStatus): string {
  switch (s) {
    case "W-9 On File": return "bg-green-100 text-green-800";
    case "W-8 On File": return "bg-blue-100 text-blue-800";
    case "Missing": return "bg-red-100 text-red-800";
    case "Expired": return "bg-amber-100 text-amber-800";
    case "Requested": return "bg-gray-100 text-gray-700";
    default: return "bg-gray-100 text-gray-600";
  }
}

const CATEGORY_OPTIONS = [
  { value: "", label: "All" },
  { value: "Property Management", label: "Property Management" },
  { value: "Professional Services", label: "Professional Services" },
  { value: "Household", label: "Household" },
  { value: "Maintenance", label: "Maintenance" },
  { value: "Personal", label: "Personal" },
  { value: "Charitable", label: "Charitable" },
];

const TAX_ID_OPTIONS = [
  { value: "", label: "All" },
  { value: "On File", label: "On File" },
  { value: "Missing", label: "Missing" },
  { value: "Expired", label: "Expired" },
  { value: "Requested", label: "Requested" },
];

const NINETEEN_OPTIONS = [
  { value: "", label: "All" },
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];

const ENTITY_OPTIONS = [
  { value: "", label: "All" },
  ...Array.from(new Set(MOCK_VENDORS.map((v) => v.entityName))).map((n) => ({ value: n, label: n })),
];

export default function Vendors1099Page() {
  const { show: showToast } = useToast();
  const [vendors, setVendors] = useState<Vendor[]>(() => deepClone(MOCK_VENDORS));
  const [activeTab, setActiveTab] = useState<"directory" | "summary" | "filings">("directory");
  const [viewVendor, setViewVendor] = useState<Vendor | null>(null);
  const [addVendorOpen, setAddVendorOpen] = useState(false);
  const [requestW9Vendor, setRequestW9Vendor] = useState<Vendor | null>(null);
  const [uploadW9Open, setUploadW9Open] = useState(false);
  const [summaryYear, setSummaryYear] = useState("2026");
  const [generateLoading, setGenerateLoading] = useState(false);
  const [prepareFiling, setPrepareFiling] = useState<typeof MOCK_YEAR_END_FILINGS[0] | null>(null);

  const filterConfig = useMemo(
    () => ({
      search: { type: "search" as const, fields: ["name", "category"], searchType: "fuzzy" as const },
      category: { field: "category", type: "exact" as const },
      status: { field: "status", type: "exact" as const },
      requires1099: {
        field: "requires1099",
        type: "exact" as const,
        predicate: (row: Vendor & Record<string, unknown>, value: unknown) => {
          if (!value) return true;
          const v = row as Vendor;
          return value === "yes" ? v.requires1099 : !v.requires1099;
        },
      },
      taxIdStatusFilter: {
        field: "taxIdStatus",
        type: "exact" as const,
        predicate: (row: Vendor & Record<string, unknown>, value: unknown) => {
          if (!value) return true;
          const v = row as Vendor;
          if (value === "On File") return v.taxIdStatus === "W-9 On File" || v.taxIdStatus === "W-8 On File";
          return v.taxIdStatus === value;
        },
      },
    }),
    []
  );

  const table = useTableState<Vendor & Record<string, unknown>>(
    vendors as (Vendor & Record<string, unknown>)[],
    filterConfig,
    { initialSortKey: "name", initialSortDir: "asc", initialPageSize: 10, urlKeyPrefix: "vendors" }
  );

  const filterBarFilters = useMemo(
    () => [
      { key: "category", label: "Category", value: String(table.filters.category ?? ""), options: CATEGORY_OPTIONS, placeholder: "Category" },
      { key: "taxIdStatusFilter", label: "Tax ID Status", value: String(table.filters.taxIdStatusFilter ?? ""), options: TAX_ID_OPTIONS, placeholder: "Tax ID" },
      { key: "requires1099", label: "1099 Required", value: String(table.filters.requires1099 ?? ""), options: NINETEEN_OPTIONS, placeholder: "1099" },
      { key: "status", label: "Status", value: String(table.filters.status ?? ""), options: STATUS_OPTIONS, placeholder: "Status" },
    ],
    [table.filters]
  );

  const stats = useMemo(() => {
    const active = vendors.filter((v) => v.status === "Active").length;
    const need1099 = vendors.filter((v) => v.requires1099).length;
    const missingTaxId = vendors.filter((v) => v.taxIdStatus === "Missing" || v.taxIdStatus === "Expired").length;
    const ytdTotal = vendors.reduce((s, v) => s + v.ytdPayments, 0);
    return { active, need1099, missingTaxId, ytdTotal };
  }, [vendors]);

  const handleRequestW9 = () => {
    if (!requestW9Vendor) return;
    setVendors((prev) => prev.map((v) => (v.id === requestW9Vendor.id ? { ...v, taxIdStatus: "Requested" as TaxIdStatus } : v)));
    showToast("success", `Request sent to ${requestW9Vendor.contactEmail}`);
    setRequestW9Vendor(null);
  };

  const handleGenerate1099 = () => {
    setGenerateLoading(true);
    setTimeout(() => {
      setGenerateLoading(false);
      showToast("success", "8 1099-NEC forms generated. Ready for review.");
    }, 1500);
  };

  const summary1099Vendors = useMemo(() => vendors.filter((v) => v.requires1099 || v.t4aRequired), [vendors]);
  const actionNeededVendors = useMemo(() => vendors.filter((v) => (v.requires1099 || v.t4aRequired) && (v.taxIdStatus === "Missing" || v.taxIdStatus === "Expired")), [vendors]);
  const canGenerate1099 = actionNeededVendors.length === 0 && summary1099Vendors.some((v) => v.requires1099);

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Vendors & 1099 / T4A Management</h1>
          <p className="mt-1 text-sm text-muted">Vendor master database and year-end reporting</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setAddVendorOpen(true)} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">+ Add Vendor</button>
          <button type="button" className="rounded border border-border bg-surface px-4 py-2 text-sm font-medium text-muted hover:bg-background">Run Year-End 1099s</button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Active Vendors</p>
          <p className="font-mono text-xl font-semibold">{stats.active}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">1099 Required</p>
          <p className="font-mono text-xl font-semibold">{stats.need1099} vendors</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Missing Tax IDs</p>
          <p className={`font-mono text-xl font-semibold ${stats.missingTaxId > 0 ? "text-amber-600" : ""}`}>{stats.missingTaxId} vendors</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">YTD Payments (all)</p>
          <p className="font-mono text-xl font-semibold">{formatCAD(stats.ytdTotal)}</p>
        </div>
      </div>

      <div className="mt-6 border-b border-border">
        <nav className="flex gap-4">
          {(["directory", "summary", "filings"] as const).map((tab) => (
            <button key={tab} type="button" onClick={() => setActiveTab(tab)} className={`border-b-2 px-1 py-2 text-sm font-medium ${activeTab === tab ? "border-primary text-primary" : "border-transparent text-muted hover:text-[var(--color-sidebar)]"}`}>
              {tab === "directory" && "Vendor Directory"}
              {tab === "summary" && "1099 / T4A Summary"}
              {tab === "filings" && "Year-End Filings"}
            </button>
          ))}
        </nav>
      </div>

      {/* TAB: Vendor Directory */}
      {activeTab === "directory" && (
        <>
          <div className="mt-6">
            <FilterBar searchPlaceholder="Search name, category..." searchValue={String(table.filters.search ?? "")} onSearchChange={(v) => table.setFilter("search", v)} filters={filterBarFilters} onFilterChange={(k, v) => table.setFilter(k, v)} activeFilterCount={table.activeFilterCount} onClearAll={() => table.clearAllFilters()} resultsLabel={table.filteredCount === 0 ? "No vendors." : `Showing ${table.filteredCount} vendor(s).`} />
          </div>
          {table.filteredCount === 0 ? (
            <FamilyEmptyState variant="vendors" ctaLabel="+ Add Vendor" onCtaClick={() => setAddVendorOpen(true)} />
          ) : (
          <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
                  <tr>
                    <th className="w-12 px-2 py-3" />
                    <th className="px-4 py-3 font-medium">Vendor Name</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Entity</th>
                    <th className="px-4 py-3 font-medium">Tax ID Status</th>
                    <th className="px-4 py-3 text-right font-medium">YTD Payments</th>
                    <th className="px-4 py-3 font-medium">1099 Required</th>
                    <th className="px-4 py-3 font-medium">Payment Method</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {table.rows.map((row) => (
                    <tr key={row.id} className="bg-surface">
                      <td className="w-12 px-2 py-3"><input type="checkbox" className="rounded border-border" /></td>
                      <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{row.name}</td>
                      <td className="px-4 py-3 text-muted">{row.category}</td>
                      <td className="px-4 py-3 text-muted">{row.entityName}</td>
                      <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${getTaxIdStatusClass(row.taxIdStatus)}`}>{row.taxIdStatus}</span></td>
                      <td className="px-4 py-3 text-right font-mono">{formatCAD(row.ytdPayments)}</td>
                      <td className="px-4 py-3">{row.requires1099 ? "Yes" : "No"}</td>
                      <td className="px-4 py-3 text-muted">{row.paymentMethod}</td>
                      <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${row.status === "Active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}>{row.status}</span></td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" onClick={() => setViewVendor(row)} className="text-primary hover:underline">View</button>
                        <span className="mx-1 text-muted">|</span>
                        <button type="button" className="text-muted hover:underline">Edit</button>
                        <span className="mx-1 text-muted">|</span>
                        <button type="button" onClick={() => setRequestW9Vendor(row)} className="text-muted hover:underline">Request W-9</button>
                        <span className="mx-1 text-muted">|</span>
                        <button type="button" className="text-muted hover:underline">View Payments</button>
                        <span className="mx-1 text-muted">|</span>
                        <button type="button" className="text-muted hover:underline">Deactivate</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {table.filteredCount > 0 && <Pagination page={table.page} totalPages={table.totalPages} pageSize={table.pageSize} totalCount={table.filteredCount} onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />}
          </div>
          )}
        </>
      )}

      {/* TAB: 1099 / T4A Summary */}
      {activeTab === "summary" && (
        <div className="mt-6 space-y-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted">Year:</span>
            <select value={summaryYear} onChange={(e) => setSummaryYear(e.target.value)} className="rounded-input border border-border bg-surface px-3 py-2 text-sm">
              <option value="2026">2026</option>
              <option value="2025">2025</option>
            </select>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 shadow-card">
            <h2 className="text-sm font-semibold text-muted">Readiness Checklist</h2>
            <ul className="mt-2 space-y-1 text-sm">
              <li className={stats.missingTaxId > 0 ? "text-amber-700" : "text-green-700"}>✓ {stats.need1099 - stats.missingTaxId} of {stats.need1099} vendors have valid tax IDs {stats.missingTaxId > 0 && `(${stats.missingTaxId} missing — amber)`}</li>
              <li className="text-green-700">✓ All payments reconciled</li>
              {stats.missingTaxId > 0 && <li className="text-amber-700">⚠ {stats.missingTaxId} vendors missing W-9 — forms must be collected before filing</li>}
            </ul>
          </div>

          {actionNeededVendors.length > 0 && (
            <div className="rounded-card border border-border bg-surface shadow-card overflow-hidden">
              <h2 className="px-4 py-3 text-sm font-semibold text-muted bg-[var(--color-background)]">Action Needed</h2>
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[var(--color-background)] text-xs text-muted"><tr><th className="px-4 py-2 font-medium">Vendor Name</th><th className="px-4 py-2 font-medium">Issue</th><th className="px-4 py-2 text-right font-medium">YTD Amount</th><th className="px-4 py-2 font-medium">Action</th></tr></thead>
                <tbody className="divide-y divide-border">
                  {actionNeededVendors.map((v) => (
                    <tr key={v.id}><td className="px-4 py-2 font-medium">{v.name}</td><td className="px-4 py-2 text-muted">{v.taxIdStatus === "Missing" ? "Missing W-9 — Cannot generate 1099" : "Tax ID Expired — Re-collect required"}</td><td className="px-4 py-2 text-right font-mono">{formatCAD(v.ytdPayments)}</td><td className="px-4 py-2"><button type="button" onClick={() => setRequestW9Vendor(v)} className="text-primary hover:underline">{v.taxIdStatus === "Missing" ? "Request W-9" : "Request New W-9"}</button></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="rounded-card border border-border bg-surface shadow-card overflow-hidden">
            <h2 className="px-4 py-3 text-sm font-semibold text-muted bg-[var(--color-background)]">1099 Summary (all 1099-required vendors)</h2>
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--color-background)] text-xs text-muted">
                <tr><th className="px-4 py-2 font-medium">Vendor</th><th className="px-4 py-2 text-right font-medium">YTD Payments</th><th className="px-4 py-2 font-medium">1099 Type</th><th className="px-4 py-2 font-medium">Threshold Met</th><th className="px-4 py-2 font-medium">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {summary1099Vendors.map((v) => (
                  <tr key={v.id}>
                    <td className="px-4 py-2 font-medium">{v.name}</td>
                    <td className="px-4 py-2 text-right font-mono">{formatCAD(v.ytdPayments)}</td>
                    <td className="px-4 py-2 text-muted">{v.requires1099 ? "1099-NEC" : "T4A"}</td>
                    <td className="px-4 py-2">{v.ytdPayments >= 600 ? "Yes ($600+)" : v.ytdPayments >= 500 ? "Yes ($500+)" : "No"}</td>
                    <td className="px-4 py-2"><span className={`rounded-full px-2 py-0.5 text-xs ${v.filingStatus === "Filed" ? "bg-green-100 text-green-800" : v.filingStatus === "Ready to File" ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-600"}`}>{v.filingStatus ?? "Pending"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-4 py-2 text-xs text-muted">Threshold: $600+ for 1099-NEC (US) / $500+ for T4A (Canada)</p>
          </div>

          <div className="flex justify-end">
            <button type="button" disabled={!canGenerate1099 || generateLoading} onClick={handleGenerate1099} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed">
              {generateLoading ? "Generating…" : "Generate All 1099-NEC Forms"}
            </button>
          </div>
        </div>
      )}

      {/* TAB: Year-End Filings */}
      {activeTab === "filings" && (
        <div className="mt-6 overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-xs text-muted">
              <tr><th className="px-4 py-3 font-medium">Filing Type</th><th className="px-4 py-3 font-medium">Jurisdiction</th><th className="px-4 py-3 font-medium">Due Date</th><th className="px-4 py-3 font-medium">Forms</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 text-right font-medium">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {MOCK_YEAR_END_FILINGS.map((f) => (
                <tr key={f.id} className="bg-surface">
                  <td className="px-4 py-3 font-medium">{f.filingType}</td>
                  <td className="px-4 py-3 text-muted">{f.jurisdiction}</td>
                  <td className="px-4 py-3 font-mono text-muted">{f.dueDate}</td>
                  <td className="px-4 py-3 text-muted">{f.formCount} forms</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${f.status === "Filed" ? "bg-green-100 text-green-800" : f.status === "Draft" ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-600"}`}>{f.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => setPrepareFiling(f)} className="text-primary hover:underline">{f.status === "Draft" ? "Review" : "Prepare"}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View Vendor slide-over */}
      <SlideOverPanel open={!!viewVendor} onClose={() => setViewVendor(null)} title={viewVendor?.name ?? "Vendor Profile"} width="default">
        {viewVendor && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-background p-3 text-sm">
              <p><span className="text-muted">Contact:</span> {viewVendor.contactEmail}</p>
              {viewVendor.contactPhone && <p><span className="text-muted">Phone:</span> {viewVendor.contactPhone}</p>}
              <p><span className="text-muted">Tax ID:</span> {viewVendor.taxId}</p>
              <p><span className="text-muted">Bank info:</span> {viewVendor.bankInfo}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-muted">Payment history (last 12)</h3>
              <div className="mt-2 overflow-x-auto rounded border border-border">
                <table className="min-w-full text-xs">
                  <thead className="bg-[var(--color-background)]"><tr><th className="px-2 py-1 text-left font-medium">Date</th><th className="px-2 py-1 text-right font-medium">Amount</th><th className="px-2 py-1 text-left font-medium">Reference</th></tr></thead>
                  <tbody className="divide-y divide-border">
                    {getMockPaymentHistory(viewVendor.id).map((p, i) => (
                      <tr key={i}><td className="px-2 py-1">{p.date}</td><td className="px-2 py-1 text-right font-mono">{formatCAD(p.amount)}</td><td className="px-2 py-1">{p.reference}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-muted">Documents — W-9</h3>
              <div className="mt-2 rounded-lg border-2 border-dashed border-border bg-background p-4 text-center text-sm text-muted">Drop W-9 here or click to upload</div>
              <button type="button" onClick={() => { setUploadW9Open(true); }} className="mt-2 rounded border border-primary bg-primary/10 px-3 py-1 text-sm font-medium text-primary">Upload W-9</button>
            </div>
          </div>
        )}
      </SlideOverPanel>

      {/* Add Vendor slide-over */}
      <SlideOverPanel open={addVendorOpen} onClose={() => setAddVendorOpen(false)} title="Add Vendor" width="default">
        <div className="space-y-4">
          <div><label className="block text-xs font-medium text-muted">Vendor Name</label><input type="text" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" placeholder="Legal or DBA name" /></div>
          <div><label className="block text-xs font-medium text-muted">Category</label><select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm">{CATEGORY_OPTIONS.filter((o) => o.value).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
          <div><label className="block text-xs font-medium text-muted">Entity</label><select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm">{ENTITY_OPTIONS.filter((o) => o.value).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
          <div><label className="block text-xs font-medium text-muted">Contact Email</label><input type="email" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs font-medium text-muted">Phone</label><input type="tel" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs font-medium text-muted">Tax ID (masked)</label><input type="text" className="mt-1 w-full rounded-input border border-border px-3 py-2 font-mono text-sm" placeholder="***-**-1234" /></div>
          <div><label className="block text-xs font-medium text-muted">Tax ID Type</label><select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm"><option>SIN</option><option>BN</option><option>EIN</option></select></div>
          <div><label className="block text-xs font-medium text-muted">Payment Method</label><select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm"><option>ACH</option><option>Check</option><option>Wire</option><option>Credit Card</option></select></div>
          <div className="flex items-center gap-2"><input type="checkbox" id="req1099" className="rounded border-border" /><label htmlFor="req1099" className="text-sm">1099 Required</label></div>
          <div className="flex items-center gap-2"><input type="checkbox" id="t4a" className="rounded border-border" /><label htmlFor="t4a" className="text-sm">T4A Required</label></div>
          <div><label className="block text-xs font-medium text-muted">Notes</label><textarea className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" rows={2} /></div>
          <p className="text-xs text-muted">Upload W-9 / W-8 now (optional)</p>
          <div className="rounded-lg border-2 border-dashed border-border bg-background p-3 text-center text-xs text-muted">Drop file or click to upload</div>
          <div className="flex gap-2 border-t border-border pt-4">
            <button type="button" onClick={() => setAddVendorOpen(false)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
            <button type="button" onClick={() => { setAddVendorOpen(false); showToast("success", "Vendor added successfully."); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Save Vendor</button>
          </div>
        </div>
      </SlideOverPanel>

      <ConfirmModal isOpen={!!requestW9Vendor} onClose={() => setRequestW9Vendor(null)} onConfirm={handleRequestW9} title="Request W-9 / W-8" message={requestW9Vendor ? `Send W-9 / W-8 request to ${requestW9Vendor.contactEmail}?` : ""} confirmLabel="Send Request" confirmStyle="primary" />

      <Modal open={uploadW9Open} onClose={() => setUploadW9Open(false)} title="Upload W-9">
        <div className="space-y-4">
          <div className="rounded-lg border-2 border-dashed border-border bg-background p-6 text-center text-sm text-muted">Drop W-9 document here or click to browse</div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setUploadW9Open(false)} className="rounded border border-border px-3 py-1 text-sm text-muted">Cancel</button>
            <button type="button" onClick={() => { setUploadW9Open(false); if (viewVendor) { setVendors((prev) => prev.map((v) => (v.id === viewVendor.id ? { ...v, taxIdStatus: "W-9 On File" as TaxIdStatus } : v))); setViewVendor((v) => v ? { ...v, taxIdStatus: "W-9 On File" as TaxIdStatus } : null); } showToast("success", "W-9 uploaded."); }} className="rounded border border-primary bg-primary px-3 py-1 text-sm text-white">Upload</button>
          </div>
        </div>
      </Modal>

      <SlideOverPanel open={!!prepareFiling} onClose={() => setPrepareFiling(null)} title={prepareFiling ? `${prepareFiling.filingType} — Preview` : "Forms Preview"} width="default">
        {prepareFiling && (
          <div className="space-y-4">
            <p className="text-sm text-muted">Preview of forms for review. {prepareFiling.formCount} form(s) will be generated.</p>
            <div className="rounded-lg border border-border bg-[#FAFAF8] p-4 font-mono text-xs">
              <p>Filing: {prepareFiling.filingType}</p>
              <p>Jurisdiction: {prepareFiling.jurisdiction}</p>
              <p>Due: {prepareFiling.dueDate}</p>
              <p>Status: {prepareFiling.status}</p>
            </div>
            <p className="text-sm text-muted">Vendor list and amounts would appear here for review before filing.</p>
            <div className="flex gap-2 border-t border-border pt-4">
              <button type="button" onClick={() => setPrepareFiling(null)} className="rounded border border-border px-3 py-1 text-sm text-muted">Close</button>
              <button type="button" onClick={() => { setPrepareFiling(null); showToast("success", "Forms prepared for review."); }} className="rounded border border-primary bg-primary px-3 py-1 text-sm text-white">Continue</button>
            </div>
          </div>
        )}
      </SlideOverPanel>
    </div>
  );
}
