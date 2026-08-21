"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { AIAssistantCard } from "@/components/AIAssistantCard";
import { getPillsForPath } from "@/constants/familyAiPills";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { formatCurrency } from "@/lib/formatCurrency";
import { useToast } from "@/components/Toast";
import { Modal } from "@/components/Modal";
import {
  mockTrustDistributions,
  mockFamilyMembers,
  mockMemberTaxSummary,
  type TrustDistribution,
  type TrustAllocation,
} from "@/mock/mockHouseholdBooks";
import { deepClone } from "@/mock/mockApi";

const TRUST_INCOME_POOL = {
  total: 140000,
  eligibleDividends: 84000,
  nonEligibleDividends: 28000,
  interest: 18000,
  capitalGains: 48000,
  capitalGainsTaxable: 24000,
};

const INCOME_TYPE_LABEL: Record<string, string> = {
  eligible_dividend: "Eligible Div.",
  non_eligible_dividend: "Non-Elig. Div.",
  interest: "Interest",
  capital_gain: "Capital Gain",
  mixed: "Mixed",
};

/** One row in the allocation table (beneficiary allocation or retained) */
type AllocationRow = {
  id: string;
  memberId: string | "retained";
  memberName: string;
  marginalRate: number;
  incomeType: string;
  amount: number;
  notes: string;
};

function getMarginalRate(memberId: string): number {
  if (memberId === "retained") return 53.53;
  const tax = mockMemberTaxSummary.find((t) => t.memberId === memberId);
  if (tax) return tax.marginalRate;
  const mem = mockFamilyMembers.find((m) => m.id === memberId);
  return mem?.marginalTaxRate ?? 53.53;
}

function estimateTax(amount: number, incomeType: string, marginalRate: number): number {
  if (amount === 0) return 0;
  if (incomeType === "eligible_dividend" || incomeType === "trust_dividend") return Math.round(amount * 0.2481);
  if (incomeType === "capital_gain") return Math.round(amount * 0.5 * (marginalRate / 100));
  return Math.round(amount * (marginalRate / 100));
}

function distributionToRows(dist: TrustDistribution): AllocationRow[] {
  const rows: AllocationRow[] = [];
  let id = 0;
  const robertAlloc = dist.allocations.find((a) => a.memberId === "mem_001");
  if (robertAlloc != null) {
    rows.push({
      id: `row_${id++}`,
      memberId: "mem_001",
      memberName: "Robert Hartwell",
      marginalRate: getMarginalRate("mem_001"),
      incomeType: robertAlloc.incomeType,
      amount: robertAlloc.amount,
      notes: robertAlloc.notes,
    });
  } else {
    rows.push({
      id: `row_${id++}`,
      memberId: "mem_001",
      memberName: "Robert Hartwell",
      marginalRate: getMarginalRate("mem_001"),
      incomeType: "eligible_dividend",
      amount: 0,
      notes: "Intentionally nil",
    });
  }
  dist.allocations
    .filter((a) => a.memberId !== "mem_001")
    .forEach((a) => {
      rows.push({
        id: `row_${id++}`,
        memberId: a.memberId,
        memberName: a.memberName,
        marginalRate: getMarginalRate(a.memberId),
        incomeType: a.incomeType,
        amount: a.amount,
        notes: a.notes,
      });
    });
  rows.push({
    id: "row_retained",
    memberId: "retained",
    memberName: "Retained",
    marginalRate: 53.53,
    incomeType: "mixed",
    amount: dist.retained,
    notes: "Taxed at top personal rate",
  });
  return rows;
}

function rowsToTotalAllocated(rows: AllocationRow[]): number {
  return rows.filter((r) => r.memberId !== "retained").reduce((s, r) => s + r.amount, 0);
}

function rowsToRetained(rows: AllocationRow[]): number {
  const r = rows.find((x) => x.memberId === "retained");
  return r?.amount ?? 0;
}

export default function TrustAllocationPage() {
  const { show: showToast } = useToast();
  const [distribution, setDistribution] = useState<TrustDistribution>(() => deepClone(mockTrustDistributions[0]));
  const [editMode, setEditMode] = useState(false);
  const [resolutionModalOpen, setResolutionModalOpen] = useState(false);
  const [resolutionSigned, setResolutionSigned] = useState(false);

  const rows = useMemo(() => distributionToRows(distribution), [distribution]);
  const [editRows, setEditRows] = useState<AllocationRow[]>(() => [...rows]);
  const totalTrustIncome = distribution.totalTrustIncome;
  const totalAllocated = useMemo(() => rowsToTotalAllocated(editRows), [editRows]);
  const retained = useMemo(() => rowsToRetained(editRows), [editRows]);
  const sumValid = totalAllocated + retained === totalTrustIncome;
  const resolutionStatusLabel = resolutionSigned ? "Signed" : distribution.resolutionStatus === "Passed" ? "Resolution Passed" : distribution.resolutionStatus;

  const taxScenarioData = useMemo(
    () => [
      { name: "Scenario A (current)", tax: 47128, fill: "#059669" },
      { name: "Scenario B (all to Robert)", tax: 65548, fill: "#DC2626" },
      { name: "Scenario C (equal split)", tax: 52840, fill: "#D97706" },
    ],
    []
  );

  const openEditMode = () => {
    setEditRows(distributionToRows(distribution));
    setEditMode(true);
  };

  const cancelEdit = () => {
    setEditRows(distributionToRows(distribution));
    setEditMode(false);
  };

  const saveAllocation = () => {
    if (!sumValid) return;
    const newAllocations: TrustAllocation[] = editRows
      .filter((r) => r.memberId !== "retained")
      .map((r) => ({ memberId: r.memberId, memberName: r.memberName, incomeType: r.incomeType, amount: r.amount, notes: r.notes }));
    const newRetained = rowsToRetained(editRows);
    const newTotalAllocated = editRows.filter((r) => r.memberId !== "retained").reduce((s, r) => s + r.amount, 0);
    setDistribution((d) => ({
      ...d,
      allocations: newAllocations,
      totalAllocated: newTotalAllocated,
      retained: newRetained,
    }));
    setEditMode(false);
    showToast("success", "Trust allocation updated");
  };

  const updateEditRowAmount = (id: string, amount: number) => {
    setEditRows((prev) => prev.map((r) => (r.id === id ? { ...r, amount } : r)));
  };

  const updateEditRowNotes = (id: string, notes: string) => {
    setEditRows((prev) => prev.map((r) => (r.id === id ? { ...r, notes } : r)));
  };

  const removeEditRow = (id: string) => {
    const row = editRows.find((r) => r.id === id);
    if (!row || row.memberId === "retained" || row.memberId === "mem_001") return;
    const retainedRow = editRows.find((r) => r.memberId === "retained");
    const newRetained = (retainedRow?.amount ?? 0) + row.amount;
    setEditRows((prev) =>
      prev.map((r) => (r.memberId === "retained" ? { ...r, amount: newRetained } : r)).filter((r) => r.id !== id)
    );
  };

  const addAllocationRow = () => {
    const nextId = `row_${Date.now()}`;
    setEditRows((prev) => {
      const allocated = prev.filter((r) => r.memberId !== "retained").reduce((s, r) => s + r.amount, 0);
      const currentRetained = prev.find((r) => r.memberId === "retained")?.amount ?? 0;
      const newRetained = Math.max(0, currentRetained - 10000);
      const newAmount = currentRetained - newRetained;
      const retainedRow = prev.find((r) => r.memberId === "retained");
      const newRow: AllocationRow = {
        id: nextId,
        memberId: "mem_003",
        memberName: "Emma Hartwell",
        marginalRate: getMarginalRate("mem_003"),
        incomeType: "interest",
        amount: newAmount,
        notes: "",
      };
      const withoutRetained = prev.filter((r) => r.memberId !== "retained");
      return [...withoutRetained, newRow, { ...retainedRow!, amount: newRetained }];
    });
  };

  const displayRows = editMode ? editRows : rows;
  const displayTotalAllocated = editMode ? totalAllocated : distribution.totalAllocated;
  const displayRetained = editMode ? retained : distribution.retained;
  const totalTaxDisplay = useMemo(() => {
    return displayRows.reduce((s, r) => s + estimateTax(r.amount, r.incomeType, r.marginalRate), 0);
  }, [displayRows]);

  const handlePrintResolution = useCallback(() => {
    document.body.classList.add("wyzer-print-resolution-only");
    window.print();
    const removeClass = () => {
      document.body.classList.remove("wyzer-print-resolution-only");
      window.removeEventListener("afterprint", removeClass);
    };
    window.addEventListener("afterprint", removeClass);
    showToast("info", "Use browser print dialog to save as PDF");
  }, [showToast]);

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Trust Income Allocation</h1>
          <p className="mt-1 text-sm text-muted">Hartwell Family Trust — FY2026 Annual Distribution Planning</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
            ✓ {resolutionSigned ? "Signed" : resolutionStatusLabel} — {distribution.resolutionDate}
          </span>
          <button
            type="button"
            onClick={editMode ? cancelEdit : openEditMode}
            className="rounded border border-primary bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20"
          >
            {editMode ? "Cancel" : "Edit Allocation"}
          </button>
          <button
            type="button"
            onClick={() => setResolutionModalOpen(true)}
            className="rounded border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
          >
            Generate Trustee Resolution
          </button>
          <button type="button" className="rounded border border-border bg-surface px-4 py-2 text-sm font-medium text-muted hover:bg-[var(--color-background)]">
            View Prior Years
          </button>
          <Link href="/family/members" className="rounded border border-border px-4 py-2 text-sm font-medium text-muted hover:bg-[var(--color-background)]">
            ← Household Books
          </Link>
        </div>
      </div>

      {/* Section 1: Trust Income Pool */}
      <section className="mt-8 overflow-hidden rounded-card border border-border bg-white shadow-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Trust Income Pool</h2>
        </div>
        <div className="px-6 py-4">
          <p className="text-sm font-medium text-[var(--color-sidebar)]">Total Trust Income (FY2026): {formatCurrency(TRUST_INCOME_POOL.total)}</p>
          <ul className="mt-3 space-y-1 text-sm text-muted">
            <li>Eligible Dividends received: {formatCurrency(TRUST_INCOME_POOL.eligibleDividends)} (from Holdco)</li>
            <li>Non-Eligible Dividends: {formatCurrency(TRUST_INCOME_POOL.nonEligibleDividends)} (from operating cos)</li>
            <li>Interest earned: {formatCurrency(TRUST_INCOME_POOL.interest)} (bond/GIC)</li>
            <li>Capital Gains realized: {formatCurrency(TRUST_INCOME_POOL.capitalGains)} (→ {formatCurrency(TRUST_INCOME_POOL.capitalGainsTaxable)} taxable at 50%)</li>
          </ul>
          <div className="mt-3 border-t border-border pt-3 font-mono text-sm font-medium">
            Total Available to Allocate: {formatCurrency(TRUST_INCOME_POOL.total)}
          </div>
        </div>
        <div className="border-t border-border bg-[var(--color-background)]/60 px-6 py-4">
          <p className="text-sm italic text-muted">
            Character of income flows through to beneficiaries. Eligible dividends allocated to a beneficiary retain their eligible dividend status on their T3 slip. Capital gains flow as 50% taxable to the recipient. This is why allocation decisions matter for each beneficiary&apos;s personal tax return.
          </p>
        </div>
      </section>

      {/* Section 2: Allocation Builder */}
      <section className="mt-8 overflow-hidden rounded-card border border-border bg-white shadow-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Allocation Builder</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Beneficiary</th>
                <th className="px-4 py-3 font-medium">Marginal Rate</th>
                <th className="px-4 py-3 font-medium">Income Type</th>
                <th className="px-4 py-3 text-right font-medium">Amount Allocated</th>
                <th className="px-4 py-3 text-right font-medium">% of Pool</th>
                <th className="px-4 py-3 text-right font-medium">Est. Tax on Amount</th>
                <th className="px-4 py-3 text-right font-medium">After-Tax</th>
                <th className="px-4 py-3 font-medium">Notes</th>
                {editMode && <th className="w-10 px-4 py-3" />}
              </tr>
            </thead>
            <tbody>
              {displayRows.map((row) => {
                const estTax = estimateTax(row.amount, row.incomeType, row.marginalRate);
                const afterTax = row.amount - estTax;
                const pct = totalTrustIncome > 0 ? ((row.amount / totalTrustIncome) * 100).toFixed(0) : "0";
                const isRetained = row.memberId === "retained";
                return (
                  <tr key={row.id} className={`border-t border-border ${isRetained ? "bg-amber-50" : ""}`}>
                    <td className="px-4 py-2 font-medium text-[var(--color-sidebar)]">
                      {!isRetained && row.memberId !== "retained" ? (
                        <Link href={`/family/members/${row.memberId}`} className="text-primary hover:underline">
                          {row.memberName}
                        </Link>
                      ) : (
                        row.memberName
                      )}
                    </td>
                    <td className="px-4 py-2 text-muted">{row.marginalRate}%</td>
                    <td className="px-4 py-2">{INCOME_TYPE_LABEL[row.incomeType] ?? row.incomeType}</td>
                    <td className="px-4 py-2 text-right">
                      {editMode && !isRetained ? (
                        <input
                          type="number"
                          value={row.amount || ""}
                          onChange={(e) => updateEditRowAmount(row.id, Number(e.target.value) || 0)}
                          className="w-24 rounded border border-border px-2 py-1 text-right font-mono text-sm"
                        />
                      ) : editMode && isRetained ? (
                        <input
                          type="number"
                          value={row.amount || ""}
                          onChange={(e) => updateEditRowAmount(row.id, Number(e.target.value) || 0)}
                          className="w-24 rounded border border-border px-2 py-1 text-right font-mono text-sm"
                        />
                      ) : (
                        <span className="font-mono">{formatCurrency(row.amount)}</span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-right font-mono">{pct}%</td>
                    <td className="px-4 py-2 text-right font-mono">{formatCurrency(estTax)}</td>
                    <td className="px-4 py-2 text-right font-mono">{formatCurrency(afterTax)}</td>
                    <td className="max-w-[200px] px-4 py-2">
                      {editMode ? (
                        <input
                          type="text"
                          value={row.notes}
                          onChange={(e) => updateEditRowNotes(row.id, e.target.value)}
                          placeholder="Notes"
                          className="w-full rounded border border-border px-2 py-1 text-sm"
                        />
                      ) : (
                        <span className="text-muted">{row.notes}</span>
                      )}
                    </td>
                    {editMode && (
                      <td className="px-4 py-2">
                        {!isRetained && row.memberId !== "mem_001" && (
                          <button type="button" onClick={() => removeEditRow(row.id)} className="text-red-600 hover:underline" aria-label="Remove row">✕</button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
              <tr className="border-t-2 border-border bg-[var(--color-background)]/80 font-medium">
                <td className="px-4 py-3">TOTAL</td>
                <td className="px-4 py-3" />
                <td className="px-4 py-3" />
                <td className="px-4 py-3 text-right font-mono">{formatCurrency(displayTotalAllocated + displayRetained)}</td>
                <td className="px-4 py-3 text-right font-mono">100%</td>
                <td className="px-4 py-3 text-right font-mono">{formatCurrency(totalTaxDisplay)}</td>
                <td className="px-4 py-3 text-right font-mono">{formatCurrency((displayTotalAllocated + displayRetained) - totalTaxDisplay)}</td>
                <td className="px-4 py-3" />
                {editMode && <td className="px-4 py-3" />}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="border-t border-border px-6 py-4">
          <p className="text-sm text-muted">Family Tax Saving vs. Allocating All to Robert:</p>
          <p className="mt-1 text-lg font-semibold text-green-600">{formatCurrency(distribution.taxSavingVsConcentrated)}</p>
          <p className="mt-1 text-xs text-muted">Robert at 53.53% would pay {formatCurrency(47128 + distribution.taxSavingVsConcentrated)} = $65,548 vs. current optimal allocation of {formatCurrency(47128)}</p>
        </div>
        {editMode && (
          <div className="flex flex-wrap items-center gap-4 border-t border-border px-6 py-4">
            <button type="button" onClick={addAllocationRow} className="rounded border border-dashed border-border px-3 py-1.5 text-sm text-muted hover:bg-[var(--color-background)]">
              + Add row
            </button>
            <span className={`text-sm font-mono ${sumValid ? "text-green-600" : "text-red-600"}`}>
              Allocated: {formatCurrency(displayTotalAllocated)} + Retained: {formatCurrency(displayRetained)} = {formatCurrency(displayTotalAllocated + displayRetained)} {sumValid ? "✓" : ""}
            </span>
            {!sumValid && <span className="text-sm text-red-600">Total must equal {formatCurrency(totalTrustIncome)}</span>}
            <div className="ml-auto flex gap-2">
              <button type="button" onClick={cancelEdit} className="rounded border border-border px-4 py-2 text-sm font-medium">Cancel</button>
              <button type="button" onClick={saveAllocation} disabled={!sumValid} className="rounded bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50">Save Allocation</button>
            </div>
          </div>
        )}

        <div className="border-t border-amber-200 bg-amber-50/50 px-6 py-4">
          <p className="text-sm text-amber-800">
            Income retained in the trust is taxed at the top personal rate (53.53%) — the same as if allocated to Robert. Consider allocating the remaining {formatCurrency(displayRetained)} to family members with available room before December 31.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="rounded border border-amber-600 bg-amber-100 px-3 py-1.5 text-sm font-medium text-amber-800 hover:bg-amber-200">
              + Allocate $20,000 to Emma&apos;s TFSA
            </button>
            <button type="button" className="rounded border border-amber-600 bg-amber-100 px-3 py-1.5 text-sm font-medium text-amber-800 hover:bg-amber-200">
              + Allocate $27,600 to James
            </button>
          </div>
        </div>
      </section>

      {/* Section 3: Tax Efficiency Analysis */}
      <section className="mt-8 overflow-hidden rounded-card border border-border bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Tax Efficiency Analysis</h2>
        <div className="mt-4 h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={taxScenarioData} margin={{ top: 20, right: 20, left: 20, bottom: 60 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v / 1000}k`} />
              <Tooltip formatter={(value: number | undefined) => [value != null ? formatCurrency(value) : "", "Tax"]} labelFormatter={(l) => l} />
              <Bar dataKey="tax" name="Est. Total Tax" radius={[4, 4, 0, 0]}>
                {taxScenarioData.map((entry, index) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-center text-sm text-green-600 font-medium">Save $18,420 vs. Scenario B (all to Robert)</p>
      </section>

      {/* Section 4: Resolution Modal */}
      <Modal
        open={resolutionModalOpen}
        onClose={() => setResolutionModalOpen(false)}
        title="Trustee Resolution — Preview"
        size="lg"
      >
        <div className="space-y-6">
          <div id="resolution-print-content" className="rounded border border-border bg-white p-8 font-serif text-sm">
            <p className="text-center text-lg font-semibold">HARTWELL FAMILY TRUST</p>
            <p className="text-center font-semibold">TRUSTEE RESOLUTION</p>
            <p className="text-center text-muted">Re: Allocation of Trust Income for 2026</p>
            <div className="mt-6 space-y-4">
              <p>WHEREAS the Trust earned income of {formatCurrency(distribution.totalTrustIncome)} in the taxation year ended December 31, 2026;</p>
              <p>BE IT RESOLVED that the Trustee allocates and designates trust income to beneficiaries as follows:</p>
              <ul className="list-inside space-y-1 pl-2">
                {distribution.allocations.filter((a) => a.amount > 0).map((a) => (
                  <li key={`${a.memberId}-${a.incomeType}`}>
                    {a.memberName}: {formatCurrency(a.amount)} ({INCOME_TYPE_LABEL[a.incomeType] ?? a.incomeType})
                  </li>
                ))}
                <li>Retained in Trust: {formatCurrency(distribution.retained)}</li>
              </ul>
              <p>This resolution is passed as of {distribution.resolutionDate}.</p>
              <p className="mt-8">________________</p>
              <p>Robert Hartwell, Trustee</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setResolutionModalOpen(false)} className="rounded border border-border px-4 py-2 text-sm font-medium">Close Preview</button>
            <button
              type="button"
              onClick={handlePrintResolution}
              className="rounded border border-primary bg-primary/10 px-4 py-2 text-sm font-medium text-primary"
            >
              Download as PDF
            </button>
            <button
              type="button"
              onClick={() => {
                setResolutionSigned(true);
                showToast("success", "Resolution marked as signed");
                setResolutionModalOpen(false);
              }}
              className="rounded bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
            >
              Mark as Signed
            </button>
          </div>
        </div>
      </Modal>

      <section className="mt-8 wyzer-print-hide">
        <AIAssistantCard greeting="Trust allocation" placeholder="Ask about tax saving or resolution…" pills={getPillsForPath("/family/members/trust-allocation")} />
      </section>
    </div>
  );
}
