"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import {
  MOCK_VAULT_DOCUMENTS,
  VAULT_CATEGORY_LIST,
  getVaultCategoryCounts,
  type VaultDocument,
} from "@/mock/mockGovernance";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

const SIDEBAR_WIDTH = 200;
const MAX_TAGS_VISIBLE = 3;

function formatDate(s: string | null): string {
  if (!s) return "—";
  try {
    const d = new Date(s);
    return d.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return s;
  }
}

function getExpiryClass(expiry: string | null): string {
  if (!expiry) return "text-muted";
  const d = new Date(expiry);
  const now = new Date();
  const days = Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (days < 0) return "text-[var(--color-danger)] font-medium";
  if (days <= 90) return "text-amber-600";
  return "text-muted";
}

const entityOptions = [
  { value: "", label: "All" },
  ...Array.from(new Set(MOCK_VAULT_DOCUMENTS.map((d) => d.entityName ?? d.entityId).filter(Boolean))).map((n) => ({ value: n!, label: n! })),
];
const yearOptions = [
  { value: "", label: "All" },
  { value: "2026", label: "2026" },
  { value: "2025", label: "2025" },
  { value: "2024", label: "2024" },
  { value: "2023", label: "2023" },
];
const confidentialOptions = [
  { value: "", label: "All" },
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
];

export default function DocumentVaultPage() {
  const { show: showToast } = useToast();
  const [docs, setDocs] = useState<VaultDocument[]>(() => deepClone(MOCK_VAULT_DOCUMENTS));
  const [selectedCategory, setSelectedCategory] = useState<string>("All Documents");
  const [previewDoc, setPreviewDoc] = useState<VaultDocument | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  const categoryCounts = useMemo(() => getVaultCategoryCounts(docs), [docs]);

  const filterConfig = useMemo(
    () => ({
      search: { type: "search" as const, fields: ["name", "description", "aiTags"], searchType: "fuzzy" as const },
      entityName: { field: "entityName", type: "exact" as const },
      taxYear: { field: "taxYear", type: "exact" as const },
      isConfidential: { field: "isConfidential", type: "exact" as const, predicate: (row: VaultDocument & Record<string, unknown>, value: unknown) => {
        if (!value) return true;
        return value === "true" ? row.isConfidential === true : row.isConfidential === false;
      } },
      category: { field: "category", type: "exact" as const },
    }),
    []
  );

  const table = useTableState<VaultDocument & Record<string, unknown>>(
    docs as (VaultDocument & Record<string, unknown>)[],
    filterConfig,
    { initialSortKey: "uploadedAt", initialSortDir: "desc", initialPageSize: 10, urlKeyPrefix: "vault" }
  );

  useEffect(() => {
    table.setFilter("category", selectedCategory === "All Documents" ? "" : selectedCategory);
  }, [selectedCategory]);

  const filterBarFilters = useMemo(
    () => [
      { key: "entityName", label: "Entity", value: String(table.filters.entityName ?? ""), options: entityOptions, placeholder: "Entity" },
      { key: "taxYear", label: "Year", value: String(table.filters.taxYear ?? ""), options: yearOptions, placeholder: "Year" },
      { key: "isConfidential", label: "Confidential", value: String(table.filters.isConfidential ?? ""), options: confidentialOptions, placeholder: "Confidential" },
    ],
    [table.filters]
  );

  const expiringSoon = useMemo(() => docs.filter((d) => d.expiryDate && (new Date(d.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24) <= 90).length, [docs]);

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Document Vault</h1>
          <p className="mt-1 text-sm text-muted">Centralized repository for all family office legal and financial documents</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setUploadOpen(true)} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">+ Upload Document</button>
          <button type="button" className="rounded border border-border bg-surface px-4 py-2 text-sm font-medium text-muted hover:bg-[var(--color-background)]">🔍 Search Vault</button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Total Documents</p>
          <p className="font-mono text-xl font-semibold">{docs.length}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Entities Covered</p>
          <p className="font-mono text-xl font-semibold">{new Set(docs.map((d) => d.entityId)).size}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Expiring Soon (90 days)</p>
          <p className="font-mono text-xl font-semibold">{expiringSoon}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Last Upload</p>
          <p className="font-mono text-lg font-semibold">2 hours ago</p>
        </div>
      </div>

      <div className="mt-6 flex gap-6">
        <aside className="w-[200px] shrink-0 rounded-card border border-border bg-surface p-4 shadow-card">
          <h3 className="text-xs font-semibold uppercase text-muted">Category</h3>
          <nav className="mt-3 space-y-0.5">
            {VAULT_CATEGORY_LIST.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${selectedCategory === cat ? "border-l-4 border-primary bg-primary/5 font-semibold text-primary" : "text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"}`}
              >
                <span>📁 {cat}</span>
                <span className="text-xs text-muted">({categoryCounts[cat] ?? 0})</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <FilterBar
            searchPlaceholder="Search name, tags, description..."
            searchValue={String(table.filters.search ?? "")}
            onSearchChange={(v) => table.setFilter("search", v)}
            filters={filterBarFilters}
            onFilterChange={(k, v) => table.setFilter(k, v)}
            activeFilterCount={table.activeFilterCount}
            onClearAll={() => table.clearAllFilters()}
            resultsLabel={table.filteredCount === 0 ? "No documents." : `Showing ${table.filteredCount} document(s).`}
          />

          <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
                  <tr>
                    <th className="w-12 px-2 py-3" />
                    <th className="px-4 py-3 font-medium">Document Name</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Entity</th>
                    <th className="px-4 py-3 font-medium">Year</th>
                    <th className="px-4 py-3 font-medium">Uploaded</th>
                    <th className="px-4 py-3 font-medium">AI Tags</th>
                    <th className="px-4 py-3 font-medium">Expiry</th>
                    <th className="px-4 py-3 font-medium">Confidential</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {table.filteredCount === 0 ? (
                    <tr><td colSpan={10} className="px-4 py-12 text-center text-muted">No documents match.</td></tr>
                  ) : (
                    table.rows.map((row) => (
                      <tr key={row.id} className="bg-surface">
                        <td className="w-12 px-2 py-3"><input type="checkbox" className="rounded border-border" /></td>
                        <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{row.name}</td>
                        <td className="px-4 py-3 text-muted">{row.category}</td>
                        <td className="px-4 py-3 text-muted">{row.entityName ?? row.entityId}</td>
                        <td className="px-4 py-3 font-mono text-muted">{row.taxYear ?? "—"}</td>
                        <td className="px-4 py-3 text-muted">{formatDate(row.uploadedAt)}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {(row.aiTags.slice(0, MAX_TAGS_VISIBLE) as string[]).map((t) => (
                              <span key={t} className="rounded bg-primary/10 px-1.5 py-0.5 text-xs text-primary">{t}</span>
                            ))}
                            {row.aiTags.length > MAX_TAGS_VISIBLE && <span className="text-xs text-muted">+{row.aiTags.length - MAX_TAGS_VISIBLE}</span>}
                          </div>
                        </td>
                        <td className={`px-4 py-3 font-mono text-sm ${getExpiryClass(row.expiryDate)}`}>{row.expiryDate ? formatDate(row.expiryDate) : "—"}</td>
                        <td className="px-4 py-3">{row.isConfidential ? <span className="text-muted" title="Confidential">🔒</span> : "—"}</td>
                        <td className="px-4 py-3 text-right">
                          <button type="button" onClick={() => setPreviewDoc(row)} className="text-primary hover:underline">View</button>
                          <button type="button" onClick={() => showToast("success", "Download started")} className="ml-2 text-primary hover:underline">Download</button>
                          <span className="mx-1 text-muted">|</span>
                          <button type="button" className="text-muted hover:underline">Share</button>
                          <button type="button" className="ml-1 text-muted hover:underline">Edit Metadata</button>
                          <button type="button" className="ml-1 text-muted hover:underline">Move</button>
                          <button type="button" className="ml-1 text-muted hover:underline">Archive</button>
                          <button type="button" className="ml-1 text-muted hover:underline">Delete</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {table.filteredCount > 0 && <Pagination page={table.page} totalPages={table.totalPages} pageSize={table.pageSize} totalCount={table.filteredCount} onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />}
          </div>
        </div>
      </div>

      <Modal open={!!previewDoc} onClose={() => setPreviewDoc(null)} title={previewDoc?.name ?? "Document Preview"} size="lg">
        {previewDoc && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-border bg-[#FAFAF8] p-4 font-mono text-xs">
                <p className="font-semibold text-[var(--color-sidebar)]">Document viewer (mock)</p>
                <p className="mt-2 text-muted">{previewDoc.description}</p>
                <p className="mt-2">File: {previewDoc.name} · {previewDoc.fileSizeMB} MB · {previewDoc.fileType.toUpperCase()}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted">Metadata</p>
                <p className="mt-1 text-sm">Category: {previewDoc.category}</p>
                <p className="text-sm">Entity: {previewDoc.entityName ?? previewDoc.entityId}</p>
                <p className="text-sm">Uploaded: {formatDate(previewDoc.uploadedAt)}</p>
                <p className="text-xs font-medium text-muted mt-2">AI Tags</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {previewDoc.aiTags.map((t) => (
                    <span key={t} className="rounded bg-primary/10 px-1.5 py-0.5 text-xs text-primary">{t}</span>
                  ))}
                </div>
                <input type="text" placeholder="+ Add Tag" className="mt-2 w-full rounded-input border border-border px-2 py-1 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button type="button" onClick={() => showToast("success", "Download started")} className="rounded border border-border px-4 py-2 text-sm text-muted">Download</button>
              <button type="button" className="rounded border border-border px-4 py-2 text-sm text-muted">Replace</button>
              <button type="button" className="rounded border border-border px-4 py-2 text-sm text-muted">Archive</button>
              <button type="button" onClick={() => setPreviewDoc(null)} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Close</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload to Vault" size="lg">
        <div className="space-y-4">
          <p className="text-sm text-muted">Document upload for vault (pre-configured with category, expiry, confidential).</p>
          <div><label className="block text-xs font-medium text-muted">Document Category</label><select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm">{VAULT_CATEGORY_LIST.filter((c) => c !== "All Documents").map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
          <div><label className="block text-xs font-medium text-muted">Expiry Date (optional)</label><input type="date" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" /></div>
          <div><label className="flex items-center gap-2"><input type="checkbox" defaultChecked /> <span className="text-sm">Confidential (default on for vault)</span></label></div>
          <div className="rounded-lg border-2 border-dashed border-border bg-background p-6 text-center text-muted">Drop files here or click to browse</div>
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <button type="button" onClick={() => setUploadOpen(false)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
            <button type="button" onClick={() => { setUploadOpen(false); showToast("success", "Document uploaded to vault."); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Upload</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
