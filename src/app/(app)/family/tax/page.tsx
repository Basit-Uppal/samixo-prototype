"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MOCK_CAPITAL_GAINS,
  MOCK_ESTIMATED_TAX_BY_ENTITY,
  MOCK_TAX_CALENDAR,
  MOCK_K1_SLIPS,
  MOCK_PRL_LOANS,
} from "@/mock/mockTaxData";
import { mockFamilyMembers, mockMemberTaxSummary } from "@/mock/mockHouseholdBooks";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function getDaysUntil(dateStr: string): number {
  const d = new Date(dateStr);
  const now = new Date();
  return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function getDeadlineClass(dateStr: string): string {
  const days = getDaysUntil(dateStr);
  if (days < 0) return "text-[var(--color-danger)] font-medium";
  if (days <= 7) return "text-amber-600";
  return "text-muted";
}

export default function TaxDashboardPage() {
  const [viewByMember, setViewByMember] = useState(false);
  const hasOverduePRL = MOCK_PRL_LOANS.some((p) => p.status === "Interest Overdue");
  const netRealized = MOCK_CAPITAL_GAINS.ytdRealized.longTerm.gains - MOCK_CAPITAL_GAINS.ytdRealized.longTerm.losses +
    MOCK_CAPITAL_GAINS.ytdRealized.shortTerm.gains - MOCK_CAPITAL_GAINS.ytdRealized.shortTerm.losses;
  const familyEstTaxTotal = mockMemberTaxSummary.reduce((s, t) => s + t.estimatedTaxLiability.total, 0);

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
          Tax Intelligence
        </h1>
        <p className="mt-1 text-sm text-muted">
          Real-time tax position across all entities — FY2026
        </p>
      </div>

      {hasOverduePRL && (
        <div className="mt-6 rounded-lg border border-[var(--color-danger)] bg-red-50 p-4">
          <p className="font-medium text-[var(--color-danger)]">
            ⚠ 1 prescribed rate loan has overdue interest — attribution risk if not paid.{" "}
            <Link href="/family/prl" className="underline">View →</Link>
          </p>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Net Realized Gains YTD</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-success)]">{formatCAD(netRealized)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Unrealized Gain Total</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-sidebar)]">{formatCAD(MOCK_CAPITAL_GAINS.unrealized.gains - MOCK_CAPITAL_GAINS.unrealized.losses)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Est. Tax Liability YTD (Family)</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-sidebar)]">{formatCAD(familyEstTaxTotal)}</p>
          <p className="text-[10px] text-muted mt-0.5">From member tax summaries</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Harvest Opportunities</p>
          <p className="font-mono text-xl font-semibold text-amber-600">{MOCK_CAPITAL_GAINS.harvestOpportunities} positions</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Cross-Border Filings</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-sidebar)]">2 upcoming deadlines</p>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
            {viewByMember ? "Estimated Tax by Member" : "Estimated Tax by Entity"}
          </h2>
          <div className="flex gap-2">
            <button type="button" onClick={() => setViewByMember(false)} className={`rounded px-3 py-1.5 text-sm font-medium ${!viewByMember ? "bg-primary/10 text-primary" : "bg-[var(--color-background)] text-muted hover:bg-white/10"}`}>By Entity</button>
            <button type="button" onClick={() => setViewByMember(true)} className={`rounded px-3 py-1.5 text-sm font-medium ${viewByMember ? "bg-primary/10 text-primary" : "bg-[var(--color-background)] text-muted hover:bg-white/10"}`}>View by Member</button>
          </div>
        </div>
        <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
          {viewByMember ? (
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--color-background)] text-xs text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium w-28">Metric</th>
                  {mockFamilyMembers.map((m) => (
                    <th key={m.id} className="px-4 py-3 text-right font-medium">{m.shortName}</th>
                  ))}
                  <th className="px-4 py-3 text-right font-medium">Family</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr className="bg-surface"><td className="px-4 py-2 font-medium text-[var(--color-sidebar)]">Total Income</td>{mockFamilyMembers.map((m) => { const t = mockMemberTaxSummary.find(x => x.memberId === m.id); return <td key={m.id} className="px-4 py-2 text-right font-mono">{formatCAD(t?.ytdIncome.totalGross ?? 0)}</td>; })}<td className="px-4 py-2 text-right font-mono font-medium">{formatCAD(mockMemberTaxSummary.reduce((s, t) => s + t.ytdIncome.totalGross, 0))}</td></tr>
                <tr className="bg-surface"><td className="px-4 py-2 font-medium text-[var(--color-sidebar)]">Taxable Income</td>{mockFamilyMembers.map((m) => { const t = mockMemberTaxSummary.find(x => x.memberId === m.id); return <td key={m.id} className="px-4 py-2 text-right font-mono">{formatCAD(t?.ytdIncome.totalTaxable ?? 0)}</td>; })}<td className="px-4 py-2 text-right font-mono font-medium">{formatCAD(mockMemberTaxSummary.reduce((s, t) => s + t.ytdIncome.totalTaxable, 0))}</td></tr>
                <tr className="bg-surface"><td className="px-4 py-2">Federal Tax</td>{mockFamilyMembers.map((m) => { const t = mockMemberTaxSummary.find(x => x.memberId === m.id); return <td key={m.id} className="px-4 py-2 text-right font-mono">{formatCAD(t?.estimatedTaxLiability.federal ?? 0)}</td>; })}<td className="px-4 py-2 text-right font-mono">{formatCAD(mockMemberTaxSummary.reduce((s, t) => s + t.estimatedTaxLiability.federal, 0))}</td></tr>
                <tr className="bg-surface"><td className="px-4 py-2">Provincial Tax</td>{mockFamilyMembers.map((m) => { const t = mockMemberTaxSummary.find(x => x.memberId === m.id); return <td key={m.id} className="px-4 py-2 text-right font-mono">{formatCAD(t?.estimatedTaxLiability.provincial ?? 0)}</td>; })}<td className="px-4 py-2 text-right font-mono">{formatCAD(mockMemberTaxSummary.reduce((s, t) => s + t.estimatedTaxLiability.provincial, 0))}</td></tr>
                <tr className="bg-surface font-medium"><td className="px-4 py-2">Total Est. Tax</td>{mockFamilyMembers.map((m) => { const t = mockMemberTaxSummary.find(x => x.memberId === m.id); return <td key={m.id} className="px-4 py-2 text-right font-mono">{formatCAD(t?.estimatedTaxLiability.total ?? 0)}</td>; })}<td className="px-4 py-2 text-right font-mono">{formatCAD(familyEstTaxTotal)}</td></tr>
                <tr className="bg-surface"><td className="px-4 py-2">Tax Paid YTD</td>{mockFamilyMembers.map((m) => { const t = mockMemberTaxSummary.find(x => x.memberId === m.id); return <td key={m.id} className="px-4 py-2 text-right font-mono">{formatCAD(t?.taxPaidYTD ?? 0)}</td>; })}<td className="px-4 py-2 text-right font-mono">{formatCAD(mockMemberTaxSummary.reduce((s, t) => s + t.taxPaidYTD, 0))}</td></tr>
                <tr className="bg-surface font-medium"><td className="px-4 py-2">Balance Owing</td>{mockFamilyMembers.map((m) => { const t = mockMemberTaxSummary.find(x => x.memberId === m.id); return <td key={m.id} className="px-4 py-2 text-right font-mono">{formatCAD(t?.taxOwingBalance ?? 0)}</td>; })}<td className="px-4 py-2 text-right font-mono">{formatCAD(mockMemberTaxSummary.reduce((s, t) => s + t.taxOwingBalance, 0))}</td></tr>
              </tbody>
            </table>
          ) : (
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--color-background)] text-xs text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Entity Name</th>
                  <th className="px-4 py-3 text-right font-medium">YTD Income</th>
                  <th className="px-4 py-3 text-right font-medium">Realized Gains</th>
                  <th className="px-4 py-3 text-right font-medium">Est. Tax</th>
                  <th className="px-4 py-3 text-right font-medium">Q1 Payment</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {MOCK_ESTIMATED_TAX_BY_ENTITY.map((e) => (
                  <tr key={e.entityId} className="bg-surface">
                    <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{e.entityName}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCAD(e.ytdIncome)}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCAD(e.realizedGains)}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCAD(e.estTax)}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCAD(e.q1Payment)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${e.q1Status === "Scheduled" ? "bg-blue-100 text-blue-800" : e.q1Status === "Paid" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"}`}>{e.q1Status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="border-t border-border px-4 py-2">
            <button type="button" className="text-sm font-medium text-primary hover:underline">Schedule All Q1 Payments</button>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Tax Calendar (next 90 days)</h2>
        <ul className="mt-4 space-y-2">
          {MOCK_TAX_CALENDAR.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-4 py-3">
              <span className={`font-mono text-sm ${getDeadlineClass(item.date)}`}>{item.date}</span>
              <span className="flex-1 text-sm text-[var(--color-sidebar)]">{item.description}</span>
              <span className="font-mono text-sm text-muted">{item.amount != null ? (typeof item.amount === "number" ? formatCAD(item.amount) : item.amount) : "—"}</span>
              <span className="text-sm text-muted">{item.entity}</span>
              <button type="button" className="rounded border border-primary bg-primary/10 px-2 py-1 text-xs font-medium text-primary">Schedule</button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">K-1 / T3 Season Status</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted">
                <th className="px-2 py-2 font-medium">Document</th>
                <th className="px-2 py-2 font-medium">Partnership</th>
                <th className="px-2 py-2 font-medium">Type</th>
                <th className="px-2 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {MOCK_K1_SLIPS.map((s) => (
                <tr key={s.id}>
                  <td className="px-2 py-2 text-[var(--color-sidebar)]">{s.documentName}</td>
                  <td className="px-2 py-2 text-muted">{s.partnershipName}</td>
                  <td className="px-2 py-2">{s.slipType ?? "K-1"}</td>
                  <td className="px-2 py-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${
                      s.status === "Posted" ? "bg-green-100 text-green-800" : s.status === "Extracted" ? "bg-blue-100 text-blue-800" : s.status === "Needs Review" ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-700"
                    }`}>{s.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4">
          <Link href="/family/k1-ingestion" className="text-sm font-medium text-primary hover:underline">Go to K-1 Ingestion →</Link>
        </p>
      </div>
    </div>
  );
}
