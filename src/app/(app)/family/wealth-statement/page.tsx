"use client";

import Link from "next/link";
import { formatCurrency } from "@/lib/formatCurrency";
import { AIAssistantCard } from "@/components/AIAssistantCard";
import { getPillsForPath } from "@/constants/familyAiPills";
import { familyProfile } from "@/mock/mockFamilyOffice";
import {
  mockFamilyMembers,
  mockMemberTaxSummary,
  mockPersonalNetWorth,
  mockIncomeLedger,
  mockTrustDistributions,
} from "@/mock/mockHouseholdBooks";

const TOTAL_FAMILY_NET_WORTH = 47_500_000;
const CASH_AVAILABLE = 4_100_000;
const UPCOMING_OBLIGATIONS_30D = 890_000;
const BUDGET_YTD_PRO_RATA = 180_000;
const AFTER_TAX_FAMILY = 290_800 - 62_036;
const INCOME_SPLIT_SAVING = 18_420;
const FREE_CASH_AFTER_OBLIGATIONS = 2_433_000;

const WEALTH_OBLIGATIONS = [
  { date: "Mar 5", label: "Property management", amount: 8400 },
  { date: "Mar 10", label: "Household payroll", amount: 24200 },
  { date: "Mar 15", label: "Q1 estimated tax", amount: 78000 },
  { date: "Mar 15", label: "Capital calls", amount: 650000 },
  { date: "Mar 28", label: "PRL interest", amount: 1840 },
];
const OBLIGATIONS_TOTAL = WEALTH_OBLIGATIONS.reduce((s, o) => s + o.amount, 0);

const NET_WORTH_TABLE = {
  corporate: { robert: 34450, margaret: 2840, emma: 1800, james: 1800, total: 40890 },
  personalInv: { robert: 2840, margaret: 1200, emma: 630, james: 264, total: 4934 },
  rrsp: { robert: 0, margaret: 840, emma: 84, james: 42, total: 966 },
  tfsa: { robert: 420, margaret: 320, emma: 210, james: 84, total: 1034 },
  realEstate: { robert: 8400, margaret: 0, emma: 0, james: 0, total: 8400 },
  personalAssets: { robert: 1240, margaret: 420, emma: 42, james: 28, total: 1730 },
  cash: { robert: 210, margaret: 84, emma: 28, james: 14, total: 336 },
  totalAssets: { robert: 47560, margaret: 5704, emma: 2794, james: 2232, total: 58290 },
  totalLiab: { robert: 84, margaret: 0, emma: 0, james: 0, total: 84 },
  netWorth: { robert: 47476, margaret: 5704, emma: 2794, james: 2232, total: 58206 },
};

const INVESTMENT_ROWS = [
  { entity: "Hartwell Holdings Inc.", aum: 22100000, ytd: 5.8, benchmark: 5.2 },
  { entity: "Hartwell Family Trust", aum: 14200000, ytd: 6.4, benchmark: 5.8 },
  { entity: "RH Real Estate LP", aum: 7500000, ytd: 8.1, benchmark: 6.0 },
  { entity: "RH US Holdings LLC", aum: 3100000, ytd: 4.2, benchmark: 4.5 },
  { entity: "Hartwell Foundation", aum: 2100000, ytd: 3.9, benchmark: 3.5 },
];

function fmtK(n: number): string {
  if (n === 0) return "—";
  return `$${n.toLocaleString()}K`;
}

function incomeByType(memberId: string): Record<string, number> {
  const entries = mockIncomeLedger.filter((e) => e.memberId === memberId);
  const out: Record<string, number> = {
    employment: 0,
    eligibleDividends: 0,
    nonEligibleDividends: 0,
    trustDistributions: 0,
    capitalGains: 0,
    interest: 0,
    other: 0,
  };
  entries.forEach((e) => {
    if (e.incomeType === "employment_salary" || e.incomeType === "employment_bonus") out.employment += e.grossAmount;
    else if (e.incomeType === "eligible_dividend" || e.incomeType === "trust_dividend") out.eligibleDividends += e.grossAmount;
    else if (e.incomeType === "non_eligible_dividend") out.nonEligibleDividends += e.grossAmount;
    else if (e.incomeType === "trust_distribution") out.trustDistributions += e.grossAmount;
    else if (e.incomeType === "capital_gain" || e.incomeType === "trust_capital_gain") out.capitalGains += e.grossAmount;
    else if (e.incomeType === "interest") out.interest += e.grossAmount;
    else out.other += e.grossAmount;
  });
  return out;
}

export default function WealthStatementPage() {
  const members = mockFamilyMembers;
  const taxSummaries = mockMemberTaxSummary;
  const totalIncome = taxSummaries.reduce((s, t) => s + t.ytdIncome.totalGross, 0);
  const totalTax = taxSummaries.reduce((s, t) => s + t.estimatedTaxLiability.total, 0);
  const effectiveRate = totalIncome > 0 ? ((totalTax / totalIncome) * 100).toFixed(2) : "0";
  const afterTaxTotal = totalIncome - totalTax;
  const variance = afterTaxTotal - BUDGET_YTD_PRO_RATA;

  return (
    <div className="wealth-statement-content mx-auto max-w-[1400px] px-8 py-8">
      {/* Print-only cover header */}
      <div className="wyzer-print-only hidden print:block text-center border-b border-border pb-4 mb-6">
        <h1 className="font-display text-2xl font-semibold">{familyProfile.name}</h1>
        <p className="text-sm text-muted">Consolidated Wealth Statement · As of March 1, 2026</p>
        <p className="text-xs text-muted mt-2">Confidential</p>
      </div>

      {/* Page Header */}
      <div className="wyzer-print-hide flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Consolidated Wealth Statement</h1>
          <p className="mt-1 text-sm text-muted">The Hartwell Family · As of March 1, 2026</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select className="rounded border border-border bg-surface px-3 py-2 text-sm">
            <option>Period: YTD 2026</option>
          </select>
          <button type="button" onClick={() => window.print()} className="rounded border border-primary bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20">
            Print / Export PDF
          </button>
          <button type="button" className="rounded border border-border bg-surface px-4 py-2 text-sm font-medium text-muted hover:bg-[var(--color-background)]">
            Share
          </button>
        </div>
      </div>

      {/* Section 1: Executive Summary Banner */}
      <section className="wyzer-print-section-break mt-8 rounded-card border border-[#0F172A] bg-[#0F172A] p-6 shadow-card text-white">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <p className="text-sm text-white/70">Total Family Net Worth</p>
            <p className="mt-1 font-mono text-[40px] font-semibold text-white">
              {formatCurrency(TOTAL_FAMILY_NET_WORTH)}
            </p>
            <p className="mt-1 text-xs text-white/60">CAD · As of March 1, 2026</p>
            <p className="mt-1 text-sm text-[var(--color-success)]">▲ $320,000 (0.68%) from yesterday</p>
          </div>
          <div className="flex flex-col justify-center space-y-2 text-sm">
            <p>YTD Family Income: <span className="font-mono">{formatCurrency(totalIncome)}</span></p>
            <p>Total Tax Liability: <span className="font-mono">{formatCurrency(totalTax)}</span> <span className="text-white/70">({effectiveRate}% effective rate)</span></p>
            <p>Cash Available: <span className="font-mono">{formatCurrency(CASH_AVAILABLE)}</span></p>
            <p>Upcoming Obligations: <span className="font-mono">{formatCurrency(UPCOMING_OBLIGATIONS_30D)}</span> <span className="text-white/70">(30 days)</span></p>
          </div>
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-white/60">By member</p>
            {members.map((m) => {
              const nw = mockPersonalNetWorth.find((n) => n.memberId === m.id);
              const val = nw?.netWorth ?? 0;
              const pct = TOTAL_FAMILY_NET_WORTH > 0 ? ((val / TOTAL_FAMILY_NET_WORTH) * 100).toFixed(1) : "0";
              return (
                <div key={m.id} className="flex items-center gap-2 mt-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white" style={{ backgroundColor: m.avatarColor }}>{m.initials}</span>
                  <span className="min-w-0 flex-1 truncate text-sm">{m.shortName}</span>
                  <span className="font-mono text-sm">{formatCurrency(val)}</span>
                  {m.id === "mem_001" && <span className="text-xs text-white/70">(99.9%)</span>}
                </div>
              );
            })}
            <p className="mt-2 text-xs italic text-white/60">Robert&apos;s share includes all family entities; other members show direct interests only.</p>
          </div>
        </div>
      </section>

      {/* Section 2: Income Summary YTD */}
      <section className="mt-8 overflow-hidden rounded-card border border-border bg-white shadow-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Income — Year to Date 2026</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--color-background)] text-muted">
              <tr>
                <th className="px-4 py-3 text-left font-medium w-48">Income type</th>
                {members.map((m) => (
                  <th key={m.id} className="px-4 py-3 text-right font-medium">
                    <div className="flex items-center justify-end gap-1">
                      <span className="h-6 w-6 rounded-full text-xs font-medium text-white flex items-center justify-center shrink-0" style={{ backgroundColor: m.avatarColor }}>{m.initials}</span>
                      {m.shortName} · {mockMemberTaxSummary.find((t) => t.memberId === m.id)?.marginalRate ?? 0}%
                    </div>
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {["employment", "eligibleDividends", "nonEligibleDividends", "trustDistributions", "capitalGains", "interest", "other"].map((key) => {
                const label = key === "employment" ? "Employment Income" : key === "eligibleDividends" ? "Eligible Dividends" : key === "nonEligibleDividends" ? "Non-Eligible Dividends" : key === "trustDistributions" ? "Trust Distributions" : key === "capitalGains" ? "Capital Gains (taxable)" : key === "interest" ? "Interest" : "Other";
                const rowTotal = members.reduce((s, m) => s + (incomeByType(m.id)[key] ?? 0), 0);
                return (
                  <tr key={key} className="border-t border-border">
                    <td className="px-4 py-2 text-[var(--color-sidebar)]">{label}</td>
                    {members.map((m) => {
                      const v = incomeByType(m.id)[key] ?? 0;
                      return <td key={m.id} className="px-4 py-2 text-right font-mono">{v === 0 ? "—" : formatCurrency(v)}</td>;
                    })}
                    <td className="px-4 py-2 text-right font-mono font-medium">{rowTotal === 0 ? "—" : formatCurrency(rowTotal)}</td>
                  </tr>
                );
              })}
              <tr className="border-t-2 border-border bg-[var(--color-background)]/80 font-medium">
                <td className="px-4 py-2">TOTAL GROSS</td>
                {members.map((m) => (
                  <td key={m.id} className="px-4 py-2 text-right font-mono">{formatCurrency(mockMemberTaxSummary.find((t) => t.memberId === m.id)?.ytdIncome.totalGross ?? 0)}</td>
                ))}
                <td className="px-4 py-2 text-right font-mono">{formatCurrency(totalIncome)}</td>
              </tr>
              <tr className="border-t border-border font-medium">
                <td className="px-4 py-2">Est. Tax</td>
                {members.map((m) => (
                  <td key={m.id} className="px-4 py-2 text-right font-mono">{formatCurrency(mockMemberTaxSummary.find((t) => t.memberId === m.id)?.estimatedTaxLiability.total ?? 0)}</td>
                ))}
                <td className="px-4 py-2 text-right font-mono">{formatCurrency(totalTax)}</td>
              </tr>
              <tr className="border-t-2 border-border font-medium">
                <td className="px-4 py-2">AFTER-TAX INCOME</td>
                {members.map((m) => {
                  const t = mockMemberTaxSummary.find((x) => x.memberId === m.id);
                  const at = (t?.ytdIncome.totalGross ?? 0) - (t?.estimatedTaxLiability.total ?? 0);
                  return <td key={m.id} className="px-4 py-2 text-right font-mono">{formatCurrency(at)}</td>;
                })}
                <td className="px-4 py-2 text-right font-mono">{formatCurrency(afterTaxTotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className={`border-t border-border px-6 py-3 ${variance >= 0 ? "bg-amber-50" : ""}`}>
          <p className="text-sm">Total family after-tax income: <span className="font-mono font-medium">{formatCurrency(afterTaxTotal)}</span></p>
          <p className="text-sm text-muted">vs. budget: {formatCurrency(BUDGET_YTD_PRO_RATA)} (pro-rated 2/12 of annual)</p>
          <p className={`text-sm font-medium ${variance >= 0 ? "text-amber-700" : ""}`}>Variance: {variance >= 0 ? "+" : ""}{formatCurrency(variance)} (amber — mostly capital gain timing)</p>
        </div>
        <p className="px-6 pb-4 text-xs italic text-muted">Trust distribution income shown in beneficiary columns. Capital gains reflect 50% taxable inclusion rate. Tax estimates are preliminary; final amounts subject to filing adjustments.</p>
      </section>

      {/* Section 3: Family Net Worth Summary — page break before for print */}
      <section className="wyzer-print-section-break mt-8 overflow-hidden rounded-card border border-border bg-white shadow-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Family Net Worth — March 1, 2026</h2>
        </div>
        <div className="overflow-x-auto p-6">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--color-background)] text-muted">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-right font-medium">Robert</th>
                <th className="px-4 py-3 text-right font-medium">Margaret</th>
                <th className="px-4 py-3 text-right font-medium">Emma</th>
                <th className="px-4 py-3 text-right font-medium">James</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-border"><td className="px-4 py-2 font-medium text-[var(--color-sidebar)]">Corporate Interests</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.corporate.robert)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.corporate.margaret)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.corporate.emma)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.corporate.james)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.corporate.total)}</td></tr>
              <tr className="border-t border-border"><td className="px-4 py-2 font-medium text-[var(--color-sidebar)]">Personal Investments</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.personalInv.robert)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.personalInv.margaret)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.personalInv.emma)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.personalInv.james)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.personalInv.total)}</td></tr>
              <tr className="border-t border-border"><td className="px-4 py-2 font-medium text-[var(--color-sidebar)]">Registered (RRSP)</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.rrsp.robert)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.rrsp.margaret)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.rrsp.emma)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.rrsp.james)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.rrsp.total)}</td></tr>
              <tr className="border-t border-border"><td className="px-4 py-2 font-medium text-[var(--color-sidebar)]">TFSA</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.tfsa.robert)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.tfsa.margaret)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.tfsa.emma)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.tfsa.james)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.tfsa.total)}</td></tr>
              <tr className="border-t border-border"><td className="px-4 py-2 font-medium text-[var(--color-sidebar)]">Real Estate</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.realEstate.robert)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.realEstate.margaret)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.realEstate.emma)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.realEstate.james)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.realEstate.total)}</td></tr>
              <tr className="border-t border-border"><td className="px-4 py-2 font-medium text-[var(--color-sidebar)]">Personal Assets</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.personalAssets.robert)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.personalAssets.margaret)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.personalAssets.emma)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.personalAssets.james)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.personalAssets.total)}</td></tr>
              <tr className="border-t border-border"><td className="px-4 py-2 font-medium text-[var(--color-sidebar)]">Cash</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.cash.robert)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.cash.margaret)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.cash.emma)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.cash.james)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.cash.total)}</td></tr>
              <tr className="border-t-2 border-border font-medium"><td className="px-4 py-2">TOTAL ASSETS</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.totalAssets.robert)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.totalAssets.margaret)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.totalAssets.emma)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.totalAssets.james)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.totalAssets.total)}</td></tr>
              <tr className="border-t border-border"><td className="px-4 py-2 font-medium">TOTAL LIABILITIES</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.totalLiab.robert)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.totalLiab.margaret)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.totalLiab.emma)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.totalLiab.james)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.totalLiab.total)}</td></tr>
              <tr className="border-t-2 border-border font-semibold"><td className="px-4 py-2">NET WORTH</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.netWorth.robert)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.netWorth.margaret)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.netWorth.emma)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.netWorth.james)}</td><td className="px-4 py-2 text-right font-mono">{fmtK(NET_WORTH_TABLE.netWorth.total)}</td></tr>
            </tbody>
          </table>
        </div>
        <p className="border-t border-border px-6 py-4 text-xs italic text-muted">Corporate Interests represent fair market value of each member&apos;s economic interest in shared entities. Combined family net worth differs from consolidated entity net worth due to trust and entity interest overlaps.</p>
      </section>

      {/* Section 4: Tax Liability Summary */}
      <section className="mt-8 overflow-hidden rounded-card border border-border bg-white shadow-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Estimated Tax Liability — FY2026</h2>
        </div>
        <div className="overflow-x-auto p-6">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--color-background)] text-muted">
              <tr>
                <th className="px-4 py-3 text-left font-medium w-36"></th>
                {members.map((m) => (
                  <th key={m.id} className="px-4 py-3 text-right font-medium">{m.shortName}</th>
                ))}
                <th className="px-4 py-3 text-right font-medium">Family</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-border"><td className="px-4 py-2 font-medium text-[var(--color-sidebar)]">Total Income</td>{members.map((m) => (<td key={m.id} className="px-4 py-2 text-right font-mono">{formatCurrency(mockMemberTaxSummary.find((t) => t.memberId === m.id)?.ytdIncome.totalGross ?? 0)}</td>))}<td className="px-4 py-2 text-right font-mono font-medium">{formatCurrency(totalIncome)}</td></tr>
              <tr className="border-t border-border"><td className="px-4 py-2 font-medium text-[var(--color-sidebar)]">Taxable Income</td>{members.map((m) => (<td key={m.id} className="px-4 py-2 text-right font-mono">{formatCurrency(mockMemberTaxSummary.find((t) => t.memberId === m.id)?.ytdIncome.totalTaxable ?? 0)}</td>))}<td className="px-4 py-2 text-right font-mono font-medium">{formatCurrency(taxSummaries.reduce((s, t) => s + t.ytdIncome.totalTaxable, 0))}</td></tr>
              <tr className="border-t border-border"><td className="px-4 py-2">Federal Tax</td>{members.map((m) => (<td key={m.id} className="px-4 py-2 text-right font-mono">{formatCurrency(mockMemberTaxSummary.find((t) => t.memberId === m.id)?.estimatedTaxLiability.federal ?? 0)}</td>))}<td className="px-4 py-2 text-right font-mono">{formatCurrency(taxSummaries.reduce((s, t) => s + t.estimatedTaxLiability.federal, 0))}</td></tr>
              <tr className="border-t border-border"><td className="px-4 py-2">Provincial Tax</td>{members.map((m) => (<td key={m.id} className="px-4 py-2 text-right font-mono">{formatCurrency(mockMemberTaxSummary.find((t) => t.memberId === m.id)?.estimatedTaxLiability.provincial ?? 0)}</td>))}<td className="px-4 py-2 text-right font-mono">{formatCurrency(taxSummaries.reduce((s, t) => s + t.estimatedTaxLiability.provincial, 0))}</td></tr>
              <tr className="border-t border-border font-medium"><td className="px-4 py-2">Total Est. Tax</td>{members.map((m) => (<td key={m.id} className="px-4 py-2 text-right font-mono">{formatCurrency(mockMemberTaxSummary.find((t) => t.memberId === m.id)?.estimatedTaxLiability.total ?? 0)}</td>))}<td className="px-4 py-2 text-right font-mono">{formatCurrency(totalTax)}</td></tr>
              <tr className="border-t border-border"><td className="px-4 py-2">Tax Paid YTD</td>{members.map((m) => (<td key={m.id} className="px-4 py-2 text-right font-mono">{formatCurrency(mockMemberTaxSummary.find((t) => t.memberId === m.id)?.taxPaidYTD ?? 0)}</td>))}<td className="px-4 py-2 text-right font-mono">{formatCurrency(taxSummaries.reduce((s, t) => s + t.taxPaidYTD, 0))}</td></tr>
              <tr className="border-t border-border font-medium"><td className="px-4 py-2">Balance Owing</td>{members.map((m) => (<td key={m.id} className="px-4 py-2 text-right font-mono">{formatCurrency(mockMemberTaxSummary.find((t) => t.memberId === m.id)?.taxOwingBalance ?? 0)}</td>))}<td className="px-4 py-2 text-right font-mono">{formatCurrency(taxSummaries.reduce((s, t) => s + t.taxOwingBalance, 0))}</td></tr>
              <tr className="border-t border-border text-muted"><td className="px-4 py-2">Effective Rate</td>{members.map((m) => (<td key={m.id} className="px-4 py-2 text-right font-mono">{(mockMemberTaxSummary.find((t) => t.memberId === m.id)?.averageRate ?? 0).toFixed(2)}%</td>))}<td className="px-4 py-2 text-right font-mono">{effectiveRate}%</td></tr>
              <tr className="border-t border-border text-muted"><td className="px-4 py-2">Marginal Rate</td>{members.map((m) => (<td key={m.id} className="px-4 py-2 text-right font-mono">{(mockMemberTaxSummary.find((t) => t.memberId === m.id)?.marginalRate ?? 0)}%</td>))}<td className="px-4 py-2 text-right font-mono">—</td></tr>
            </tbody>
          </table>
        </div>
        <div className="border-t border-green-200 bg-green-50 px-6 py-4">
          <p className="text-sm font-medium text-green-900">By allocating trust income optimally across family members, the Hartwell family paid {formatCurrency(totalTax)} in total tax vs. an estimated $80,456 if all income flowed to Robert. Annual saving: {formatCurrency(mockTrustDistributions[0]?.taxSavingVsConcentrated ?? INCOME_SPLIT_SAVING)}.</p>
        </div>
      </section>

      {/* Section 5: Cash Flow & Obligations — page break before for print */}
      <section className="wyzer-print-section-break mt-8">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">Cash Position & 30-Day Obligations</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-card border border-border bg-white p-6 shadow-card">
          <h3 className="text-sm font-medium text-[var(--color-sidebar)]">Available Liquidity</h3>
          <ul className="mt-2 space-y-1 text-sm font-mono">
            <li className="flex justify-between"><span className="text-muted">Cash across all entities:</span><span>{formatCurrency(CASH_AVAILABLE)}</span></li>
            <li className="flex justify-between text-amber-600"><span>Less: Reserved for taxes:</span><span>({formatCurrency(890000)})</span></li>
            <li className="flex justify-between text-amber-600"><span>Less: Committed capital calls:</span><span>({formatCurrency(650000)})</span></li>
            <li className="flex justify-between text-amber-600"><span>Less: Scheduled bill pay:</span><span>({formatCurrency(127000)})</span></li>
            <li className="flex justify-between border-t border-border pt-2 font-medium"><span>Free Cash (after obligations):</span><span>{formatCurrency(FREE_CASH_AFTER_OBLIGATIONS)}</span></li>
          </ul>
          <p className="mt-3 text-sm font-medium text-green-600">Status: ✓ Sufficient liquidity for all near-term needs</p>
        </div>
        <div className="rounded-card border border-border bg-white p-6 shadow-card">
          <h3 className="text-sm font-medium text-[var(--color-sidebar)]">Obligations Timeline (next 30 days)</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {WEALTH_OBLIGATIONS.map((o) => (
              <li key={o.date + o.label} className="flex justify-between">
                <span><span className="font-mono text-muted">{o.date}:</span> {o.label}</span>
                <span className="font-mono">{formatCurrency(o.amount)}</span>
              </li>
            ))}
            <li className="flex justify-between border-t border-border pt-2 font-medium"><span>Total:</span><span className="font-mono">{formatCurrency(OBLIGATIONS_TOTAL)}</span></li>
          </ul>
        </div>
        </div>
      </section>

      {/* Section 6: Investment Performance Snapshot */}
      <section className="mt-8 rounded-card border border-border bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Investment Performance — YTD 2026</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-[var(--color-background)] p-4">
            <p className="text-xs text-muted">YTD Return</p>
            <p className="font-mono text-xl font-semibold text-[var(--color-success)]">+6.2%</p>
            <p className="text-xs text-muted">vs benchmark +5.8% (+0.4% alpha)</p>
          </div>
          <div className="rounded-lg border border-border bg-[var(--color-background)] p-4">
            <p className="text-xs text-muted">Portfolio AUM</p>
            <p className="font-mono text-xl font-semibold">{formatCurrency(42100000)}</p>
          </div>
          <div className="rounded-lg border border-border bg-[var(--color-background)] p-4">
            <p className="text-xs text-muted">Unrealized Gains</p>
            <p className="font-mono text-xl font-semibold text-[var(--color-secondary)]">{formatCurrency(1840000)}</p>
          </div>
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--color-background)] text-muted"><tr><th className="px-4 py-2 text-left font-medium">Entity / Manager</th><th className="px-4 py-2 text-right font-medium">AUM</th><th className="px-4 py-2 text-right font-medium">YTD Return</th><th className="px-4 py-2 text-right font-medium">vs Benchmark</th></tr></thead>
            <tbody>
              {INVESTMENT_ROWS.map((r) => (
                <tr key={r.entity} className="border-t border-border"><td className="px-4 py-2">{r.entity}</td><td className="px-4 py-2 text-right font-mono">{formatCurrency(r.aum)}</td><td className="px-4 py-2 text-right font-mono">{r.ytd}%</td><td className="px-4 py-2 text-right font-mono">{r.benchmark}%</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link href="/family/performance" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">Full Investment Report →</Link>
      </section>

      <section className="mt-8 wyzer-print-hide">
        <AIAssistantCard greeting="Wealth statement" placeholder="Ask about income by member or tax summary…" pills={getPillsForPath("/family/wealth-statement")} />
      </section>

      {/* Print footer */}
      <div className="wyzer-print-only hidden print:block text-center text-xs text-muted border-t border-border pt-4 mt-8">
        Hartwell Family Office · Confidential · Page <span className="font-mono">1 of 3</span>
      </div>
    </div>
  );
}
