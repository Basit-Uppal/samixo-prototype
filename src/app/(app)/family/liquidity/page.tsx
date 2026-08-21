"use client";

import { useState } from "react";
import {
  MOCK_LIQUIDITY_WATERFALL,
  MOCK_LIQUIDITY_OBLIGATIONS,
  MOCK_LIQUIDITY_BY_ENTITY,
} from "@/mock/mockInvestments";
import { useToast } from "@/components/Toast";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function getAmountClass(amount: number): string {
  if (amount >= 100_000) return "text-[var(--color-danger)] font-medium";
  if (amount >= 10_000) return "text-amber-600";
  return "text-muted";
}

const totalObligations = MOCK_LIQUIDITY_WATERFALL.next30Days + MOCK_LIQUIDITY_WATERFALL.next31to60 + MOCK_LIQUIDITY_WATERFALL.next61to90;
const maxBar = MOCK_LIQUIDITY_WATERFALL.availableLiquid + totalObligations;

export default function LiquidityPlanningPage() {
  const { show: showToast } = useToast();
  const [obligations] = useState(() => [...MOCK_LIQUIDITY_OBLIGATIONS].sort((a, b) => a.dueDate.localeCompare(b.dueDate)));
  const deficitEntity = MOCK_LIQUIDITY_BY_ENTITY.find((e) => e.surplusDeficit < 0);

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Liquidity Planning</h1>
        <p className="mt-1 text-sm text-muted">Cash needs, available liquidity, and 90-day projection</p>
      </div>

      <div className="mt-6 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Liquidity Waterfall (90 days)</h2>
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-4">
            <span className="w-48 shrink-0 text-sm font-medium text-[var(--color-sidebar)]">Available Liquid</span>
            <div className="flex-1 overflow-hidden rounded-full bg-border">
              <div className="h-8 rounded-full bg-[var(--color-secondary)]" style={{ width: `${(MOCK_LIQUIDITY_WATERFALL.availableLiquid / maxBar) * 100}%` }} />
            </div>
            <span className="w-24 shrink-0 text-right font-mono text-sm">{formatCAD(MOCK_LIQUIDITY_WATERFALL.availableLiquid)}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="w-48 shrink-0 text-sm text-muted">Next 30 Days Obligations</span>
            <div className="flex-1 overflow-hidden rounded-full bg-border">
              <div className="h-8 rounded-full bg-amber-400" style={{ width: `${(MOCK_LIQUIDITY_WATERFALL.next30Days / maxBar) * 100}%` }} />
            </div>
            <span className={`w-24 shrink-0 text-right font-mono text-sm ${getAmountClass(MOCK_LIQUIDITY_WATERFALL.next30Days)}`}>{formatCAD(MOCK_LIQUIDITY_WATERFALL.next30Days)}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="w-48 shrink-0 text-sm text-muted">Next 31–60 Days</span>
            <div className="flex-1 overflow-hidden rounded-full bg-border">
              <div className="h-8 rounded-full bg-amber-200" style={{ width: `${(MOCK_LIQUIDITY_WATERFALL.next31to60 / maxBar) * 100}%` }} />
            </div>
            <span className="w-24 shrink-0 text-right font-mono text-sm text-muted">{formatCAD(MOCK_LIQUIDITY_WATERFALL.next31to60)}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="w-48 shrink-0 text-sm text-muted">Next 61–90 Days</span>
            <div className="flex-1 overflow-hidden rounded-full bg-border">
              <div className="h-8 rounded-full bg-gray-300" style={{ width: `${(MOCK_LIQUIDITY_WATERFALL.next61to90 / maxBar) * 100}%` }} />
            </div>
            <span className="w-24 shrink-0 text-right font-mono text-sm text-muted">{formatCAD(MOCK_LIQUIDITY_WATERFALL.next61to90)}</span>
          </div>
        </div>
        <p className="mt-4 font-mono font-semibold">
          Net Available After 90 Days: <span className={MOCK_LIQUIDITY_WATERFALL.netAfter90 >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}>{formatCAD(MOCK_LIQUIDITY_WATERFALL.netAfter90)}</span>
        </p>
      </div>

      {deficitEntity && (
        <div className="mt-6 rounded-card border border-amber-200 bg-amber-50 p-4 shadow-card">
          <p className="font-medium text-amber-900">
            ⚠ {deficitEntity.entityName} may need to liquidate {formatCAD(Math.abs(deficitEntity.surplusDeficit))} of fixed income to meet the Blackstone capital call.
          </p>
          <p className="mt-1 text-sm text-amber-800">Recommend: sell XBB.TO fixed income ETF.</p>
          <button type="button" className="mt-2 text-sm font-medium text-amber-800 underline">Review →</button>
        </div>
      )}

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Upcoming Cash Needs</h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-border">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Due Date</th>
                <th className="px-4 py-3 font-medium">Obligation</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Entity</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {obligations.map((o) => (
                <tr key={o.id} className="bg-surface">
                  <td className="px-4 py-3 font-mono text-muted">{o.dueDate}</td>
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{o.obligation}</td>
                  <td className={`px-4 py-3 text-right font-mono ${getAmountClass(o.amount)}`}>{formatCAD(o.amount)}</td>
                  <td className="px-4 py-3 text-muted">{o.entity}</td>
                  <td className="px-4 py-3 text-muted">{o.type}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{o.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => showToast("success", "Scheduled")} className="text-primary hover:underline">Schedule</button>
                    <button type="button" className="ml-2 text-primary hover:underline">Approve</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Liquidity by Entity</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Entity</th>
                <th className="px-4 py-3 text-right font-medium">Cash & Equivalents</th>
                <th className="px-4 py-3 text-right font-medium">Public Securities (liquid)</th>
                <th className="px-4 py-3 text-right font-medium">Fixed Income (liquid)</th>
                <th className="px-4 py-3 text-right font-medium">Total Liquid</th>
                <th className="px-4 py-3 text-right font-medium">30-Day Obligations</th>
                <th className="px-4 py-3 text-right font-medium">Surplus / Deficit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {MOCK_LIQUIDITY_BY_ENTITY.map((e) => (
                <tr key={e.entityId} className={e.surplusDeficit < 0 ? "bg-red-50" : "bg-surface"}>
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{e.entityName}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(e.cashAndEquivalents)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(e.publicSecuritiesLiquid)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(e.fixedIncomeLiquid)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(e.totalLiquid)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(e.obligations30Day)}</td>
                  <td className={`px-4 py-3 text-right font-mono font-medium ${e.surplusDeficit >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>{e.surplusDeficit >= 0 ? formatCAD(e.surplusDeficit) : `(${formatCAD(-e.surplusDeficit)})`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
