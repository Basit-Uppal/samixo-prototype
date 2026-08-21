"use client";

import { formatCurrency } from "@/lib/formatCurrency";
import type { PersonalNetWorth } from "@/mock/mockHouseholdBooks";

type AssetRow = { category: string; label: string; value: number };

function getAssetRows(nw: PersonalNetWorth): AssetRow[] {
  const rows: AssetRow[] = [];
  if (nw.shareOfHoldco != null && nw.shareOfHoldco > 0) rows.push({ category: "Corporate Interests", label: "Share of Hartwell Holdings Inc.", value: nw.shareOfHoldco });
  if (nw.shareOfFamilyTrust != null && nw.shareOfFamilyTrust > 0) rows.push({ category: "Corporate Interests", label: "Interest in Hartwell Family Trust", value: nw.shareOfFamilyTrust });
  if (nw.shareOfRealEstateLP != null && nw.shareOfRealEstateLP > 0) rows.push({ category: "Corporate Interests", label: "Interest in RH Real Estate LP", value: nw.shareOfRealEstateLP });
  if (nw.personalInvestments != null && nw.personalInvestments > 0) rows.push({ category: "Personal Investment Accounts", label: "Personal Brokerage (RBC Direct)", value: nw.personalInvestments });
  if (nw.tfsa != null && nw.tfsa > 0) rows.push({ category: "Personal Investment Accounts", label: "TFSA", value: nw.tfsa });
  if (nw.rrsp != null && nw.rrsp > 0) rows.push({ category: "Personal Investment Accounts", label: "RRSP", value: nw.rrsp });
  if (nw.realEstate != null && nw.realEstate > 0) rows.push({ category: "Real Estate", label: "Forest Hill Residence", value: nw.realEstate });
  if (nw.personalAssets != null && nw.personalAssets > 0) {
    rows.push({ category: "Personal Assets", label: "Art & Collectibles", value: Math.round(nw.personalAssets * 0.68) });
    rows.push({ category: "Personal Assets", label: "Vehicles", value: Math.round(nw.personalAssets * 0.32) });
  }
  if (nw.cashPersonal != null && nw.cashPersonal > 0) rows.push({ category: "Cash & Liquid", label: "Personal Chequing/Savings", value: nw.cashPersonal });
  return rows;
}

function getLiabilityLines(nw: PersonalNetWorth): { label: string; value: number }[] {
  const lines: { label: string; value: number }[] = [];
  if (nw.mortgages != null && nw.mortgages > 0) lines.push({ label: "Mortgage", value: nw.mortgages });
  if (nw.otherLiabilities != null && nw.otherLiabilities > 0) lines.push({ label: "Personal Line of Credit", value: nw.otherLiabilities });
  return lines;
}

export function PersonalNetWorthStatement({
  data,
  asOfDateLabel,
  updatedLabel,
  showDownloadButton = false,
  onDownload,
}: {
  data: PersonalNetWorth;
  asOfDateLabel?: string;
  updatedLabel?: string;
  showDownloadButton?: boolean;
  onDownload?: () => void;
}) {
  const assetRows = getAssetRows(data);
  const liabilityLines = getLiabilityLines(data);
  let lastCategory = "";
  return (
    <div className="rounded-card border border-border bg-white shadow-card overflow-hidden">
      <div className="border-b border-border bg-[var(--color-background)] px-4 py-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">Assets</p>
      </div>
      {assetRows.map((row) => {
        const showCat = row.category !== lastCategory;
        if (showCat) lastCategory = row.category;
        return (
          <div key={`${row.category}-${row.label}`}>
            {showCat && (
              <div className="border-b border-border bg-[var(--color-background)]/60 px-4 py-1.5">
                <p className="text-xs font-medium text-muted">{row.category}</p>
              </div>
            )}
            <div className="flex justify-between border-b border-border/60 px-4 py-2">
              <span className="text-sm text-[var(--color-sidebar)]">{row.label}</span>
              <span className="font-mono text-sm">{formatCurrency(row.value)}</span>
            </div>
          </div>
        );
      })}
      <div className="flex justify-between border-t-2 border-border bg-[var(--color-background)]/80 px-4 py-3">
        <span className="font-semibold text-[var(--color-sidebar)]">TOTAL ASSETS</span>
        <span className="font-mono font-semibold">{formatCurrency(data.totalAssets)}</span>
      </div>

      <div className="border-b border-border bg-[var(--color-background)] px-4 py-2 mt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">Liabilities</p>
      </div>
      {liabilityLines.map((line) => (
        <div key={line.label} className="flex justify-between border-b border-border/60 px-4 py-2">
          <span className="text-sm text-[var(--color-sidebar)]">{line.label}</span>
          <span className="font-mono text-sm">{formatCurrency(line.value)}</span>
        </div>
      ))}
      <div className="flex justify-between border-t-2 border-border bg-[var(--color-background)]/80 px-4 py-3">
        <span className="font-semibold text-[var(--color-sidebar)]">TOTAL LIABILITIES</span>
        <span className="font-mono font-semibold">{formatCurrency(data.totalLiabilities)}</span>
      </div>

      <div className="flex justify-between border-t-2 border-double border-border bg-primary/5 px-4 py-4">
        <span className="font-display font-semibold text-[var(--color-sidebar)]">PERSONAL NET WORTH</span>
        <span className="font-mono text-lg font-semibold">{formatCurrency(data.netWorth)}</span>
      </div>

      {(asOfDateLabel || updatedLabel || showDownloadButton) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 text-xs text-muted">
          <span>{asOfDateLabel ?? `As of ${data.asOfDate}`}</span>
          {updatedLabel && <span>{updatedLabel}</span>}
          {showDownloadButton && (
            <button type="button" onClick={onDownload} className="text-primary hover:underline">
              Download Personal Statement
            </button>
          )}
        </div>
      )}
    </div>
  );
}
