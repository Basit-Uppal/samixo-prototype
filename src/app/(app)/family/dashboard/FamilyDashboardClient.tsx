"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AIAssistantCard } from "@/components/AIAssistantCard";
import { DataFreshness } from "@/components/DataFreshness";
import { getPillsForPath } from "@/constants/familyAiPills";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { familyProfile } from "@/mock/mockFamilyOffice";
import {
  MOCK_NET_WORTH_30D,
  MOCK_ENTITY_BREAKDOWN,
  MOCK_ENTITIES,
  MOCK_AGENT_RUNS,
  MOCK_OBLIGATIONS,
} from "@/mock/mockFamilyDashboard";
import { mockFamilyMembers, mockMemberTaxSummary, mockTrustDistributions } from "@/mock/mockHouseholdBooks";

function formatCAD(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n.toLocaleString()}`;
}

function formatCADFull(n: number): string {
  return `CAD $${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function obligationAmountClass(amount: number): string {
  if (amount >= 100_000) return "text-[var(--color-danger)] font-mono";
  if (amount >= 10_000) return "text-amber-600 font-mono";
  return "text-muted font-mono";
}

export default function FamilyDashboardClient() {
  const pathname = usePathname();
  const [briefingOpen, setBriefingOpen] = useState(true);
  const dashboardPills = getPillsForPath(pathname ?? "/family/dashboard") ?? ["Net Worth", "Tax Position", "Capital Calls", "Bills"];

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-[28px] font-semibold text-[var(--color-sidebar)]">
            Family Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">
            Good morning, Robert. Here&apos;s your family&apos;s financial position as of March 1, 2026.
          </p>
        </div>
        <DataFreshness label="Updated 2 hours ago" onRefresh={() => {}} />
      </div>

      {/* ROW 1: NET WORTH HERO CARD */}
      <div className="mt-8 rounded-card border border-[#0F172A] bg-[#0F172A] p-6 shadow-card">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div>
            <p className="text-[13px] text-white/70">Total Family Net Worth</p>
            <p className="mt-1 font-mono text-[36px] font-semibold text-white">
              {formatCADFull(familyProfile.totalNetWorth)}
            </p>
            <p className="mt-1 text-sm text-[var(--color-success)]">
              ▲ $320,000 (0.68%) since yesterday
            </p>
            <p className="mt-1 text-xs text-white/60">
              Across 8 entities · Updated 2 hours ago
            </p>
          </div>
          <div className="flex flex-col justify-center">
            <div className="h-[80px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_NET_WORTH_30D} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
                  <defs>
                    <linearGradient id="heroFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="white" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="white" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="white"
                    strokeWidth={1.5}
                    fill="url(#heroFill)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-white/60">
              By Entity
            </p>
            <div className="space-y-2">
              {MOCK_ENTITY_BREAKDOWN.map((e) => (
                <div key={e.name} className="flex items-center gap-2">
                  <span className="w-[140px] shrink-0 truncate text-xs font-mono text-white">
                    {e.name}
                  </span>
                  <span className="w-14 shrink-0 text-right text-xs font-mono text-white">
                    {formatCAD(e.value)}
                  </span>
                  <div className="h-2 flex-1 min-w-0 rounded bg-white/10">
                    <div
                      className="h-full rounded bg-[var(--color-secondary)]"
                      style={{ width: `${e.percent}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right text-xs font-mono text-white/80">
                    {e.percent}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ROW 2: 5 KPI CARDS */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "YTD Investment Return", value: "+6.2%", sub: "▲ vs 5.8% benchmark", trend: "green" },
          { label: "Cash & Liquid Assets", value: "$4.1M", sub: "Available across entities", trend: "neutral" },
          { label: "Open Bills (AP)", value: "$127K", sub: "14 invoices pending", trend: "neutral" },
          { label: "Tax Liability YTD", value: "$312K", sub: "Estimated Q1 2026", trend: "neutral" },
          { label: "Upcoming Obligations", value: "$890K", sub: "Next 30 days", trend: "neutral" },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-card border border-border bg-surface p-4 shadow-card"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {card.label}
            </p>
            <p className="mt-1 font-mono text-xl font-semibold text-[var(--color-sidebar)]">
              {card.value}
            </p>
            <p className={`mt-0.5 text-xs ${card.trend === "green" ? "text-[var(--color-success)]" : "text-muted"}`}>
              {card.sub}
            </p>
          </div>
        ))}
      </div>

      {/* ROW 3 */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[60%_1fr]">
        <div className="space-y-4">
          <AIAssistantCard greeting="✨ Good morning, Robert." placeholder="+ Ask about your family's finances..." pills={dashboardPills} />
          <div className="mt-4 rounded-card border border-border bg-surface p-4 shadow-card">
            <div className="mt-0 border-t border-border pt-4">
              <button
                type="button"
                onClick={() => setBriefingOpen(!briefingOpen)}
                className="flex w-full items-center justify-between text-left"
              >
                <span className="font-medium text-[var(--color-sidebar)]">Since yesterday</span>
                <span className="text-muted">{briefingOpen ? "▾" : "▸"}</span>
              </button>
              {briefingOpen && (
                <ul className="mt-3 space-y-1.5 text-sm text-muted">
                  <li>· Hartwell Holdings: Dividend received $18,400 (3 entities affected)</li>
                  <li>· Capital call notice: Blackstone RE Fund III — $250,000 due Mar 15</li>
                  <li>· Bill pay: 3 invoices approved, $42,000 disbursed</li>
                  <li>· K-1 received: Cedar Hill Capital LP — ready for extraction</li>
                  <li>· Tax alert: Q1 estimated payment due March 15 — $78,000 (Fed + Prov)</li>
                </ul>
              )}
              {briefingOpen && (
                <div className="mt-4">
                  <p className="text-xs font-medium text-muted">Suggested actions:</p>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">→ Review and approve capital call</span>
                      <button type="button" className="rounded border border-primary bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Approve</button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">→ Extract K-1: Cedar Hill Capital LP</span>
                      <button type="button" className="rounded border border-[var(--color-secondary)] bg-[var(--color-secondary)]/10 px-2 py-0.5 text-xs font-medium text-[var(--color-secondary)]">Extract</button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">→ Schedule Q1 tax remittance</span>
                      <button type="button" className="rounded border border-border px-2 py-0.5 text-xs font-medium text-muted">Schedule</button>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button type="button" className="rounded border border-primary px-3 py-1 text-xs font-medium text-primary">Walk me through</button>
                    <button type="button" className="rounded border border-border px-3 py-1 text-xs text-muted">Dismiss</button>
                    <button type="button" className="rounded border border-border px-3 py-1 text-xs text-muted">Remind later</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <section className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
            Agent Activity
          </h2>
          <p className="mt-0.5 text-xs text-muted">Last 5 runs</p>
          <ul className="mt-4 space-y-3">
            {MOCK_AGENT_RUNS.map((run) => (
              <li
                key={run.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[var(--color-sidebar)]">{run.name}</p>
                  <p className="text-xs text-muted">{run.timeAgo}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {run.status === "Complete" && (
                    <span className="rounded-full bg-[var(--color-success)]/20 px-2 py-0.5 text-xs font-medium text-[var(--color-success)]">
                      ✓ Complete
                    </span>
                  )}
                  {run.status === "Needs Review" && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                      ⚠ Needs Review
                    </span>
                  )}
                  {run.status === "Running" && (
                    <span className="flex items-center gap-1 rounded-full bg-[var(--color-secondary)]/20 px-2 py-0.5 text-xs font-medium text-[var(--color-secondary)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-secondary)] animate-pulse" /> Running
                    </span>
                  )}
                  <Link
                    href="#"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    View
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* ROW 4 */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
            Entity Snapshot
          </h2>
          <Link
            href="/family/entities"
            className="text-sm font-medium text-primary hover:underline"
          >
            View All Entities →
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto rounded-card border border-border bg-surface shadow-card">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-xs font-medium uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Entity Name</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Jurisdiction</th>
                <th className="px-4 py-3 text-right">Net Assets</th>
                <th className="px-4 py-3 text-right">YTD Return</th>
                <th className="px-4 py-3 text-right">Cash Balance</th>
                <th className="px-4 py-3 text-right">Open Items</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {MOCK_ENTITIES.map((e, i) => (
                <tr key={e.id} className={i % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"}>
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{e.name}</td>
                  <td className="px-4 py-3 text-muted">{e.type}</td>
                  <td className="px-4 py-3 text-muted">{e.jurisdiction}</td>
                  <td className="px-4 py-3 text-right font-mono text-[var(--color-sidebar)]">{formatCAD(e.netAssets)}</td>
                  <td className="px-4 py-3 text-right font-mono text-muted">{e.ytdReturn ?? "—"}</td>
                  <td className="px-4 py-3 text-right font-mono text-muted">{formatCAD(e.cashBalance)}</td>
                  <td className="px-4 py-3 text-right font-mono text-muted">{e.openItems}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[var(--color-success)]/20 px-2 py-0.5 text-xs font-medium text-[var(--color-success)]">
                      {e.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/family/entities?id=${e.id}`} className="text-xs font-medium text-primary hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ROW 5 */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
            Upcoming Obligations (next 30 days)
          </h2>
          <ul className="mt-4 space-y-2">
            {MOCK_OBLIGATIONS.map((o) => (
              <li
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2"
              >
                <span className="font-mono text-xs text-muted">{o.date}</span>
                <span className="flex-1 text-sm text-[var(--color-sidebar)]">{o.label}</span>
                <span className={`font-mono text-sm ${obligationAmountClass(o.amount)}`}>
                  {formatCAD(o.amount)}
                </span>
                <button
                  type="button"
                  className="rounded border border-primary bg-primary/10 px-2 py-1 text-xs font-medium text-primary hover:bg-primary/20"
                >
                  {o.action}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
            Wealth Statement — March 1, 2026
          </h2>
          <div className="mt-4 space-y-2">
            {mockFamilyMembers.map((m) => {
              const tax = mockMemberTaxSummary.find((t) => t.memberId === m.id);
              const income = tax?.ytdIncome.totalGross ?? 0;
              const estTax = tax?.estimatedTaxLiability.total ?? 0;
              return (
                <Link
                  key={m.id}
                  href={`/family/members/${m.id}?tab=wealth-statement`}
                  className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 transition-colors hover:bg-[var(--color-background)] hover:border-primary/30"
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white"
                    style={{ backgroundColor: m.avatarColor }}
                  >
                    {m.initials}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium text-[var(--color-sidebar)]">{m.shortName}</span>
                  <span className="shrink-0 font-mono text-sm text-muted">
                    {formatCADFull(income)} income · {formatCADFull(estTax)} est. tax
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="mt-3 border-t border-border pt-3 font-mono text-sm">
            <p>Family total: {formatCADFull(mockMemberTaxSummary.reduce((s, t) => s + t.ytdIncome.totalGross, 0))} income · {formatCADFull(mockMemberTaxSummary.reduce((s, t) => s + t.estimatedTaxLiability.total, 0))} est. tax</p>
            <p className="mt-1 font-medium text-[var(--color-success)]">
              Income splitting saving: {formatCADFull(mockTrustDistributions[0]?.taxSavingVsConcentrated ?? 18420)}
            </p>
          </div>
          <Link
            href="/family/wealth-statement"
            className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
          >
            View Consolidated Statement →
          </Link>
        </section>
      </div>
    </div>
  );
}
