"use client";

import { useState, useMemo } from "react";
import { MOCK_PERSONAL_ASSETS, type PersonalAsset } from "@/mock/mockPersonalAssets";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

const CATEGORIES = [
  { key: "All", label: "All" },
  { key: "Real Estate", label: "Real Estate" },
  { key: "Art & Collectibles", label: "Art & Collectibles" },
  { key: "Vehicles", label: "Vehicles" },
  { key: "Aircraft/Marine", label: "Aircraft/Marine" },
  { key: "Other", label: "Other" },
];

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function formatPct(n: number): string {
  return `${n >= 0 ? "+" : ""}${n.toFixed(0)}%`;
}

function isRenewalWithin60Days(renewal: string): boolean {
  if (!renewal || renewal === "—") return false;
  const due = new Date(renewal);
  const now = new Date();
  const diff = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return diff >= 0 && diff <= 60;
}

function getCategoryIcon(cat: string): string {
  if (cat === "Real Estate") return "🏠";
  if (cat === "Art & Collectibles") return "🖼";
  if (cat === "Vehicles") return "🚗";
  if (cat === "Aircraft/Marine") return "✈";
  return "📦";
}

export default function PersonalAssetsPage() {
  const { show: showToast } = useToast();
  const [assets, setAssets] = useState<PersonalAsset[]>(() => deepClone(MOCK_PERSONAL_ASSETS));
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [detailAsset, setDetailAsset] = useState<PersonalAsset | null>(null);
  const [appraisalExtracted, setAppraisalExtracted] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (categoryFilter === "All") return assets;
    return assets.filter((a) => a.category === categoryFilter);
  }, [assets, categoryFilter]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: assets.length };
    assets.forEach((a) => { counts[a.category] = (counts[a.category] ?? 0) + 1; });
    return counts;
  }, [assets]);

  const stats = useMemo(() => {
    const totalFMV = assets.reduce((s, a) => s + a.currentFMV, 0);
    const totalCost = assets.reduce((s, a) => s + a.acquisitionCost, 0);
    const gain = totalFMV - totalCost;
    const gainPct = totalCost > 0 ? (gain / totalCost) * 100 : 0;
    const totalInsurance = assets.reduce((s, a) => s + (a.insuranceValue || 0), 0);
    return { totalFMV, totalCost, gain, gainPct, totalInsurance };
  }, [assets]);

  const handleApplyAppraisal = (assetId: string) => {
    const extracted = appraisalExtracted;
    setAppraisalExtracted(null);
    if (!extracted) return;
    setAssets((prev) =>
      prev.map((a) =>
        a.id === assetId
          ? { ...a, currentFMV: 8_400_000, lastAppraisalDate: "2025-10-01" }
          : a
      )
    );
    setDetailAsset((d) => (d?.id === assetId ? { ...d, currentFMV: 8_400_000, lastAppraisalDate: "2025-10-01" } : d));
    showToast("success", "Appraisal applied to asset record.");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
            Personal Asset Register
          </h1>
          <p className="mt-1 text-sm text-muted">
            Non-investment assets: real estate, art, vehicles, collectibles
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
          >
            + Add Asset
          </button>
          <button
            type="button"
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
          >
            Import Appraisal
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Total Asset Value (FMV)</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-sidebar)]">{formatCAD(stats.totalFMV)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">vs. Total Cost</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-sidebar)]">{formatCAD(stats.totalCost)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Unrealized Gain</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-success)]">{formatCAD(stats.gain)} ({formatPct(stats.gainPct)})</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Insurance Coverage</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-sidebar)]">{formatCAD(stats.totalInsurance)}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategoryFilter(c.key)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                categoryFilter === c.key
                  ? "bg-primary text-white"
                  : "border border-border bg-surface text-muted hover:bg-[var(--color-background)]"
              }`}
            >
              {c.key === "All" ? `All (${categoryCounts.All})` : `${c.label} (${categoryCounts[c.key] ?? 0})`}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`rounded border px-2 py-1 text-xs font-medium ${viewMode === "grid" ? "border-primary bg-primary/10 text-primary" : "border-border text-muted"}`}
          >
            ⊞ Grid
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`rounded border px-2 py-1 text-xs font-medium ${viewMode === "list" ? "border-primary bg-primary/10 text-primary" : "border-border text-muted"}`}
          >
            ≡ List
          </button>
        </div>
      </div>

      {viewMode === "grid" && (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => {
            const gain = asset.currentFMV - asset.acquisitionCost;
            const gainPct = asset.acquisitionCost > 0 ? (gain / asset.acquisitionCost) * 100 : 0;
            const renewalSoon = isRenewalWithin60Days(asset.policyRenewal);
            return (
              <div
                key={asset.id}
                className="relative rounded-card border border-border bg-surface p-4 shadow-card"
              >
                <div className="absolute right-2 top-2 text-xs font-medium text-muted">
                  {asset.entityName ?? asset.entityId}
                </div>
                {renewalSoon && (
                  <span className="absolute right-2 top-8 rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                    ⚠ Renewal Soon
                  </span>
                )}
                <div className="mb-3 flex h-24 items-center justify-center rounded-lg bg-[var(--color-background)] text-4xl">
                  {getCategoryIcon(asset.category)}
                </div>
                <h3 className="font-semibold text-[var(--color-sidebar)]">{asset.name}</h3>
                <p className="text-xs text-muted">{asset.category} · {asset.subCategory}</p>
                <dl className="mt-3 space-y-0.5 text-sm">
                  <div className="flex justify-between"><dt className="text-muted">FMV:</dt><dd className="font-mono text-[var(--color-sidebar)]">{formatCAD(asset.currentFMV)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">Cost:</dt><dd className="font-mono">{formatCAD(asset.acquisitionCost)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">Gain:</dt><dd className="font-mono text-[var(--color-success)]">{formatCAD(gain)} ({formatPct(gainPct)})</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">Insured:</dt><dd className="font-mono">{asset.insuranceValue ? formatCAD(asset.insuranceValue) : "—"}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">Last Appraisal:</dt><dd className="text-muted">{asset.lastAppraisalDate ? new Date(asset.lastAppraisalDate).toLocaleDateString("en-CA", { month: "short", year: "numeric" }) : "—"}</dd></div>
                </dl>
                <div className="mt-4 flex gap-2">
                  <button type="button" onClick={() => setDetailAsset(asset)} className="text-sm font-medium text-primary hover:underline">View Details</button>
                  <button type="button" className="text-sm text-muted hover:underline">Edit</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === "list" && (
        <div className="mt-6 overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Entity</th>
                <th className="px-4 py-3 text-right font-medium">FMV</th>
                <th className="px-4 py-3 text-right font-medium">Cost</th>
                <th className="px-4 py-3 text-right font-medium">Gain</th>
                <th className="px-4 py-3 font-medium">Last Appraisal</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {filtered.map((asset, idx) => {
                const gain = asset.currentFMV - asset.acquisitionCost;
                const gainPct = asset.acquisitionCost > 0 ? (gain / asset.acquisitionCost) * 100 : 0;
                return (
                  <tr key={asset.id} className={idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"}>
                    <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{asset.name}</td>
                    <td className="px-4 py-3 text-muted">{asset.category} · {asset.subCategory}</td>
                    <td className="px-4 py-3 text-muted">{asset.entityName ?? asset.entityId}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCAD(asset.currentFMV)}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCAD(asset.acquisitionCost)}</td>
                    <td className="px-4 py-3 text-right font-mono text-[var(--color-success)]">{formatCAD(gain)} ({formatPct(gainPct)})</td>
                    <td className="px-4 py-3 text-muted">{asset.lastAppraisalDate ? new Date(asset.lastAppraisalDate).toLocaleDateString("en-CA") : "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => setDetailAsset(asset)} className="text-primary hover:underline">View Details</button>
                      <button type="button" className="ml-2 text-muted hover:underline">Edit</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="mt-8 rounded-card border border-border bg-surface p-12 text-center text-muted">
          No assets in this category.
        </div>
      )}

      <SlideOverPanel open={!!detailAsset} onClose={() => { setDetailAsset(null); setAppraisalExtracted(null); }} title="Asset Details" width="default">
        {detailAsset && (
          <div className="space-y-6">
            <div className="flex h-20 items-center justify-center rounded-lg bg-[var(--color-background)] text-4xl">
              {getCategoryIcon(detailAsset.category)}
            </div>
            <div>
              <h3 className="font-semibold text-[var(--color-sidebar)]">{detailAsset.name}</h3>
              <p className="text-sm text-muted">{detailAsset.category} · {detailAsset.subCategory}</p>
              <p className="text-xs text-muted">{detailAsset.entityName ?? detailAsset.entityId}</p>
            </div>
            <dl className="grid gap-2 text-sm">
              <div><dt className="text-muted">Acquisition</dt><dd>{detailAsset.acquisitionDate} · {formatCAD(detailAsset.acquisitionCost)}</dd></div>
              <div><dt className="text-muted">Current FMV</dt><dd className="font-mono">{formatCAD(detailAsset.currentFMV)}</dd></div>
              <div><dt className="text-muted">Last Appraisal</dt><dd>{detailAsset.lastAppraisalDate || "—"}</dd></div>
              <div><dt className="text-muted">Notes</dt><dd>{detailAsset.notes || "—"}</dd></div>
            </dl>
            {detailAsset.depreciation > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-[var(--color-sidebar)]">Depreciation</h4>
                <p className="text-sm text-muted">Accumulated: {formatCAD(detailAsset.depreciation)}</p>
              </div>
            )}
            <div>
              <h4 className="text-sm font-semibold text-[var(--color-sidebar)]">Insurance</h4>
              <p className="text-sm">{detailAsset.insurer} · {detailAsset.policyNumber}</p>
              <p className="text-sm text-muted">Value: {detailAsset.insuranceValue ? formatCAD(detailAsset.insuranceValue) : "—"} · Renewal: {detailAsset.policyRenewal || "—"}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[var(--color-sidebar)]">Documents</h4>
              <ul className="list-inside list-disc text-sm text-muted">
                {detailAsset.documents.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <h4 className="text-sm font-semibold text-[var(--color-sidebar)]">Upload Appraisal</h4>
              <button
                type="button"
                onClick={() => setAppraisalExtracted(detailAsset.id)}
                className="mt-2 rounded border border-[var(--color-secondary)] bg-[var(--color-secondary)]/10 px-2 py-1 text-xs font-medium text-[var(--color-secondary)]"
              >
                Simulate AI extraction
              </button>
              {appraisalExtracted === detailAsset.id && (
                <div className="mt-3 rounded border border-primary/30 bg-primary/5 p-2 text-sm">
                  <p className="font-medium text-[var(--color-sidebar)]">✨ AI extracted: FMV $8,400,000 · Date: Oct 1, 2025 · Appraiser: Avison Young</p>
                  <button
                    type="button"
                    onClick={() => handleApplyAppraisal(detailAsset.id)}
                    className="mt-2 rounded border border-primary bg-primary/10 px-2 py-1 text-xs font-medium text-primary"
                  >
                    Apply to Asset Record
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </SlideOverPanel>
    </div>
  );
}
