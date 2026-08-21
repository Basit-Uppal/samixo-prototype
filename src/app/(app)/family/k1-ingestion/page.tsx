"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { MOCK_K1_SLIPS, type K1Slip } from "@/mock/mockTaxData";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";
import { mockFamilyMembers } from "@/mock/mockHouseholdBooks";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function getStatusClass(s: string): string {
  switch (s) {
    case "Posted": return "bg-green-100 text-green-800";
    case "Extracted": return "bg-blue-100 text-blue-800";
    case "Needs Review": return "bg-amber-100 text-amber-800";
    case "Extracting": return "bg-teal-100 text-teal-800 animate-pulse";
    case "Needs Extraction": return "bg-gray-100 text-gray-700";
    default: return "bg-gray-100 text-gray-700";
  }
}

function getSlipTypeClass(t: string | undefined): string {
  if (t === "K-1") return "bg-blue-100 text-blue-800";
  if (t === "T3") return "bg-teal-100 text-teal-800";
  if (t === "T5013") return "bg-purple-100 text-purple-800";
  return "bg-gray-100 text-gray-700";
}

export default function K1IngestionPage() {
  const { show: showToast } = useToast();
  const [slips, setSlips] = useState<K1Slip[]>(() => deepClone(MOCK_K1_SLIPS));
  const [reviewSlip, setReviewSlip] = useState<K1Slip | null>(null);
  const [postConfirm, setPostConfirm] = useState<K1Slip | null>(null);
  const [allocateSlip, setAllocateSlip] = useState<K1Slip | null>(null);
  const [extractingId, setExtractingId] = useState<string | null>(null);
  const membershipPct = useMemo(() => ({ mem_001: 40, mem_002: 25, mem_003: 20, mem_004: 15 }), []);

  const filterConfig = useMemo(
    () => ({
      search: { type: "search" as const, fields: ["documentName", "partnershipName"], searchType: "fuzzy" as const },
      status: { field: "status", type: "exact" as const },
    }),
    []
  );
  const table = useTableState<K1Slip & Record<string, unknown>>(
    slips as (K1Slip & Record<string, unknown>)[],
    filterConfig,
    { initialSortKey: "uploadedAt", initialSortDir: "desc", initialPageSize: 10, urlKeyPrefix: "k1" }
  );

  const extractedCount = slips.filter((s) => s.status === "Extracted" || s.status === "Posted").length;
  const needsReviewCount = slips.filter((s) => s.status === "Needs Review").length;
  const notStartedCount = slips.filter((s) => s.status === "Needs Extraction").length;

  const filterBarFilters = useMemo(
    () => [
      { key: "status", label: "Status", value: String(table.filters.status ?? ""), options: [
        { value: "", label: "All" },
        { value: "Needs Extraction", label: "Needs Extraction" },
        { value: "Extracting", label: "Extracting" },
        { value: "Extracted", label: "Extracted" },
        { value: "Needs Review", label: "Needs Review" },
        { value: "Posted", label: "Posted" },
      ], placeholder: "Status" },
    ],
    [table.filters.status]
  );

  const handleExtract = (id: string) => {
    setExtractingId(id);
    setSlips((prev) => prev.map((s) => (s.id === id ? { ...s, status: "Extracting" as const } : s)));
    setTimeout(() => {
      setSlips((prev) => prev.map((s) => (s.id === id ? { ...s, status: "Needs Review" as const, extractedData: { ordinaryIncome: 84200, capitalGains: 42000, foreignIncome: 0, distributionsReceived: 120000 }, confidence: 92 } : s)));
      setExtractingId(null);
      showToast("success", "K-1 extracted · Review extracted data");
    }, 2000);
  };

  const handlePostToGL = () => {
    if (!postConfirm) return;
    setSlips((prev) => prev.map((s) => (s.id === postConfirm.id ? { ...s, status: "Posted" as const } : s)));
    setPostConfirm(null);
    showToast("success", "K-1 posted to GL. 3 journal entries created.");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">K-1 & Partnership Slip Ingestion</h1>
          <p className="mt-1 text-sm text-muted">AI extraction for K-1, T3, T5013, and capital account statements</p>
        </div>
        <button type="button" className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">+ Upload Slip</button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Uploaded This Season</p>
          <p className="font-mono text-xl font-semibold">{slips.length} slips</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Extracted & Verified</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-success)]">{extractedCount}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Needs Review</p>
          <p className="font-mono text-xl font-semibold text-amber-600">{needsReviewCount}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Not Started</p>
          <p className="font-mono text-xl font-semibold text-muted">{notStartedCount}</p>
        </div>
      </div>

      <div className="mt-6">
        <FilterBar
          searchPlaceholder="Search document, partnership..."
          searchValue={String(table.filters.search ?? "")}
          onSearchChange={(v) => table.setFilter("search", v)}
          filters={filterBarFilters}
          onFilterChange={(k, v) => table.setFilter(k, v)}
          activeFilterCount={table.activeFilterCount}
          onClearAll={() => table.clearAllFilters()}
          resultsLabel={table.filteredCount === 0 ? "No slips." : `Showing ${table.filteredCount} slip(s).`}
        />
      </div>

      <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="w-12 px-2 py-3" />
                <th className="px-4 py-3 font-medium">Document</th>
                <th className="px-4 py-3 font-medium">Partnership Name</th>
                <th className="px-4 py-3 font-medium">Slip Type</th>
                <th className="px-4 py-3 font-medium">Tax Year</th>
                <th className="px-4 py-3 font-medium">Entity</th>
                <th className="px-4 py-3 font-medium">Upload Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Confidence</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {table.rows.map((row) => (
                <tr key={row.id} className="bg-surface">
                  <td className="w-12 px-2 py-3"><input type="checkbox" className="rounded border-border" /></td>
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{row.documentName}</td>
                  <td className="px-4 py-3 text-muted">{row.partnershipName}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${getSlipTypeClass(row.slipType)}`}>{row.slipType ?? "K-1"}</span></td>
                  <td className="px-4 py-3 font-mono text-muted">{row.taxYear}</td>
                  <td className="px-4 py-3 text-muted">{row.entityName ?? row.entityId}</td>
                  <td className="px-4 py-3 text-muted">{row.uploadedAt}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${getStatusClass(row.status)}`}>{row.status}</span></td>
                  <td className="px-4 py-3">{row.confidence != null ? <span className={row.confidence >= 80 ? "text-[var(--color-success)]" : "text-amber-600"}>{row.confidence}%</span> : "—"}</td>
                  <td className="px-4 py-3 text-right">
                    {row.status === "Needs Extraction" && (
                      <button type="button" disabled={!!extractingId} onClick={() => handleExtract(row.id)} className="text-xs text-primary hover:underline disabled:opacity-50">
                        {extractingId === row.id ? "Extracting…" : "Extract"}
                      </button>
                    )}
                    {(row.status === "Needs Review" || row.status === "Extracted") && (
                      <>
                        <button type="button" onClick={() => setReviewSlip(row)} className="text-xs text-primary hover:underline">Review</button>
                        {row.status === "Extracted" && (
                          <button type="button" onClick={() => setPostConfirm(row)} className="ml-1 text-xs text-primary hover:underline">Post to GL</button>
                        )}
                      </>
                    )}
                    {row.status === "Posted" && <span className="text-xs text-muted">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {table.filteredCount > 0 && <Pagination page={table.page} totalPages={table.totalPages} pageSize={table.pageSize} totalCount={table.filteredCount} onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />}
      </div>

      <SlideOverPanel open={!!reviewSlip} onClose={() => setReviewSlip(null)} title="Extraction Review" width="default">
        {reviewSlip && (
          <div className="flex flex-col gap-6">
            <div className="rounded-lg border border-border bg-[#FAFAF8] p-4 font-mono text-xs">
              <p className="font-semibold text-[var(--color-sidebar)]">Simulated K-1 document</p>
              <p className="mt-2">Partnership: {reviewSlip.partnershipName}</p>
              <p>Tax Year: {reviewSlip.taxYear}</p>
              <p>Ordinary Income (Box 1): $84,200</p>
              <p>Net Rental (Box 2): $0</p>
              <p>Long-Term CG (Box 9a): $42,000</p>
              <p>Other Income (Box 11): $8,400</p>
              <p>Distributions: $120,000</p>
              <p>Partner Capital (begin): $840,000 | (end): $962,000</p>
              <p>Partner % Interest: 12.4%</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-sidebar)]">Extracted fields (editable)</h3>
              <div className="mt-2 space-y-2">
                <div className="flex items-center justify-between rounded border border-border bg-surface px-3 py-2"><span className="text-muted">Box 1: Ordinary Income</span><span className="font-mono">{reviewSlip.extractedData?.ordinaryIncome != null ? formatCAD(reviewSlip.extractedData.ordinaryIncome) : "—"}</span></div>
                <div className="flex items-center justify-between rounded border border-border bg-surface px-3 py-2"><span className="text-muted">Box 2: Net Rental</span><span className="font-mono">$0</span></div>
                <div className="flex items-center justify-between rounded border border-border bg-surface px-3 py-2"><span className="text-muted">Box 9a: Long-Term CG</span><span className="font-mono">{reviewSlip.extractedData?.capitalGains != null ? formatCAD(reviewSlip.extractedData.capitalGains) : "—"}</span></div>
                <div className="flex items-center justify-between rounded border border-border bg-surface px-3 py-2"><span className="text-muted">Distributions Received</span><span className="font-mono">{reviewSlip.extractedData?.distributionsReceived != null ? formatCAD(reviewSlip.extractedData.distributionsReceived) : "—"}</span></div>
                <p className="text-xs text-muted">Confidence: {reviewSlip.confidence ?? 0}%</p>
              </div>
            </div>
            <div className="flex gap-2 border-t border-border pt-4">
              <button type="button" onClick={() => setReviewSlip(null)} className="rounded border border-border px-4 py-2 text-sm text-muted hover:bg-[var(--color-background)]">Reject & Re-extract</button>
              <button type="button" onClick={() => { setPostConfirm(reviewSlip); setReviewSlip(null); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Post to GL →</button>
            </div>
          </div>
        )}
      </SlideOverPanel>

      <ConfirmModal
        isOpen={!!postConfirm}
        onClose={() => setPostConfirm(null)}
        onConfirm={handlePostToGL}
        title="Post K-1 to GL"
        message={postConfirm ? (
          <span>
            Post K-1 data to {postConfirm.entityName ?? postConfirm.entityId} GL? Journal entries will be created.
            <div className="mt-3 pt-3 border-t border-border">
              <button type="button" onClick={() => { setAllocateSlip(postConfirm); setPostConfirm(null); }} className="text-sm font-medium text-primary hover:underline">
                Allocate to family members?
              </button>
              <p className="text-xs text-muted mt-1">Opens allocation form pre-filled with membership %</p>
            </div>
          </span>
        ) : ""}
        confirmLabel="Post to GL"
        confirmStyle="primary"
      />

      <SlideOverPanel open={!!allocateSlip} onClose={() => setAllocateSlip(null)} title="Allocate to Family Members" width="default">
        {allocateSlip && (
          <div className="space-y-4">
            <p className="text-sm text-muted">Allocate partnership income from {allocateSlip.partnershipName} to household members (pre-filled with membership %).</p>
            <ul className="space-y-2">
              {mockFamilyMembers.map((m) => (
                <li key={m.id} className="flex items-center justify-between rounded border border-border bg-[var(--color-background)] px-3 py-2">
                  <span className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium text-white" style={{ backgroundColor: m.avatarColor }}>{m.initials}</span>
                    {m.name}
                  </span>
                  <span className="font-mono text-sm">{membershipPct[m.id as keyof typeof membershipPct] ?? 0}%</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted">Allocation will create income entries in each member&apos;s Household Book.</p>
            <div className="flex gap-2 pt-4">
              <button type="button" onClick={() => { showToast("success", "Allocation saved (prototype)"); setAllocateSlip(null); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Save Allocation</button>
              <button type="button" onClick={() => setAllocateSlip(null)} className="rounded border border-border px-4 py-2 text-sm">Cancel</button>
              <Link href="/family/members" className="rounded border border-border px-4 py-2 text-sm text-muted hover:bg-[var(--color-background)]">View Household Books</Link>
            </div>
          </div>
        )}
      </SlideOverPanel>
    </div>
  );
}
