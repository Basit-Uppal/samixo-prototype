"use client";

import { useMemo } from "react";
import Link from "next/link";
import { AIAssistantCard } from "@/components/AIAssistantCard";
import { getPillsForPath } from "@/constants/familyAiPills";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import { formatCurrency } from "@/lib/formatCurrency";
import {
  mockFamilyMembers,
  mockIncomeLedger,
  mockMemberTaxSummary,
  mockPersonalNetWorth,
  mockTrustDistributions,
  mockSalaryDivOptimization,
  type IncomeType,
} from "@/mock/mockHouseholdBooks";
import { INCOME_TYPE_COLORS } from "@/constants/incomeTypeColors";

const SEGMENT_COLORS = {
  employment: INCOME_TYPE_COLORS.employment_salary,
  eligibleDividends: INCOME_TYPE_COLORS.eligible_dividend,
  trustDistributions: INCOME_TYPE_COLORS.trust_distribution,
  capitalGains: INCOME_TYPE_COLORS.capital_gain,
  interest: INCOME_TYPE_COLORS.interest,
  other: INCOME_TYPE_COLORS.other_income,
} as const;

function mapIncomeTypeToSegment(incomeType: IncomeType): keyof typeof SEGMENT_COLORS {
  switch (incomeType) {
    case "employment_salary":
    case "employment_bonus":
      return "employment";
    case "eligible_dividend":
    case "trust_dividend":
      return "eligibleDividends";
    case "trust_distribution":
    case "non_eligible_dividend":
      return "trustDistributions";
    case "capital_gain":
    case "trust_capital_gain":
      return "capitalGains";
    case "interest":
      return "interest";
    default:
      return "other";
  }
}

export default function FamilyMembersPage() {
  const chartData = useMemo(() => {
    const byMember: Record<
      string,
      { memberId: string; name: string; total: number; employment: number; eligibleDividends: number; trustDistributions: number; capitalGains: number; interest: number; other: number }
    > = {};
    for (const m of mockFamilyMembers) {
      byMember[m.id] = {
        memberId: m.id,
        name: m.shortName,
        total: 0,
        employment: 0,
        eligibleDividends: 0,
        trustDistributions: 0,
        capitalGains: 0,
        interest: 0,
        other: 0,
      };
    }
    for (const inc of mockIncomeLedger) {
      const row = byMember[inc.memberId];
      if (!row) continue;
      const seg = mapIncomeTypeToSegment(inc.incomeType);
      row[seg] += inc.grossAmount;
      row.total += inc.grossAmount;
    }
    return mockFamilyMembers.map((m) => byMember[m.id]).filter(Boolean);
  }, []);

  const summaryStats = useMemo(() => {
    const totalIncome = chartData.reduce((s, d) => s + d.total, 0);
    const totalTax = mockMemberTaxSummary.reduce((s, t) => s + t.estimatedTaxLiability.total, 0);
    const effectiveRate = totalIncome > 0 ? (totalTax / totalIncome) * 100 : 0;
    const taxSaved = mockTrustDistributions[0]?.taxSavingVsConcentrated ?? 18420;
    return { totalIncome, totalTax, effectiveRate, taxSaved };
  }, [chartData]);

  const trustDist = mockTrustDistributions[0];
  const salaryDiv = mockSalaryDivOptimization;

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Family Members</h1>
          <p className="mt-1 text-sm text-muted">
            Personal ledgers, income tracking, and tax positions for all Hartwell family members · FY2026
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/family/wealth-statement"
            className="rounded border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
          >
            View Consolidated Statement
          </Link>
          <button
            type="button"
            className="rounded border border-primary bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20"
          >
            + Record Income
          </button>
          <Link
            href="/family/members/trust-allocation"
            className="rounded border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
          >
            Run Trust Distribution →
          </Link>
        </div>
      </div>

      {/* Section 1: Family Income Overview */}
      <section className="mt-8 overflow-hidden rounded-card border border-border bg-white shadow-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Family Income — YTD 2026</h2>
          <p className="text-xs text-muted">as of March 1, 2026</p>
        </div>
        <div className="px-6 py-4">
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 12, right: 60, left: 100, bottom: 12 }}
                barCategoryGap="16%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => `$${v >= 1000 ? v / 1000 : v}${v >= 1000 ? "k" : ""}`} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={88}
                  tick={(props) => {
                    const { x, y, payload } = props;
                    const member = mockFamilyMembers.find((m) => m.shortName === payload.value);
                    const color = member?.avatarColor ?? "#6B7280";
                    return (
                      <g transform={`translate(${x},${y})`}>
                        <circle cx={-28} cy={0} r={5} fill={color} />
                        <text x={-18} y={4} textAnchor="start" fontSize={12} fill="#0F172A">
                          {payload.value}
                        </text>
                      </g>
                    );
                  }}
                />
                <Tooltip
                  formatter={(value: number | undefined) => [value != null ? formatCurrency(value) : "", ""]}
                  contentStyle={{ fontSize: 12 }}
                  labelFormatter={(_, payload) => (Array.isArray(payload) && payload[0]?.payload?.name) ?? ""}
                />
                <Bar dataKey="employment" name="Employment" stackId="a" fill={SEGMENT_COLORS.employment} />
                <Bar dataKey="eligibleDividends" name="Eligible Dividends" stackId="a" fill={SEGMENT_COLORS.eligibleDividends} />
                <Bar dataKey="trustDistributions" name="Trust Distributions" stackId="a" fill={SEGMENT_COLORS.trustDistributions} />
                <Bar dataKey="capitalGains" name="Capital Gains" stackId="a" fill={SEGMENT_COLORS.capitalGains} />
                <Bar dataKey="interest" name="Interest" stackId="a" fill={SEGMENT_COLORS.interest} />
                <Bar dataKey="other" name="Other" stackId="a" fill={SEGMENT_COLORS.other}>
                  <LabelList dataKey="total" position="right" formatter={(value: unknown) => (typeof value === "number" ? formatCurrency(value) : "")} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {/* Custom total labels on right of bars - render via reference line or custom layer; simpler: show in tooltip and in summary row. For bar end label we'd need a custom shape. Skip for now and show in summary. */}
        </div>
        <div className="flex flex-wrap items-center gap-6 border-t border-border px-6 py-4">
          <div>
            <span className="text-xs text-muted">Total Family Income YTD:</span>
            <p className="font-mono text-sm font-semibold text-[var(--color-sidebar)]">
              {formatCurrency(summaryStats.totalIncome)}
            </p>
          </div>
          <div>
            <span className="text-xs text-muted">Total Estimated Tax:</span>
            <p className="font-mono text-sm font-semibold">{formatCurrency(summaryStats.totalTax)}</p>
          </div>
          <div>
            <span className="text-xs text-muted">Effective Family Rate:</span>
            <p className="font-mono text-sm font-semibold">{summaryStats.effectiveRate.toFixed(2)}%</p>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted">Tax Saved vs. No Splitting:</span>
            <span
              className="font-mono text-sm font-semibold text-green-600"
              title="Estimated saving vs. all income allocated to principal (53.53% marginal rate)"
            >
              {formatCurrency(summaryStats.taxSaved)}
            </span>
          </div>
        </div>
      </section>

      {/* Section 2: Member Cards Grid 2×2 */}
      <section className="mt-8">
        <h2 className="sr-only">Member cards</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {mockFamilyMembers.map((member) => {
            const tax = mockMemberTaxSummary.find((t) => t.memberId === member.id);
            const netWorth = mockPersonalNetWorth.find((n) => n.memberId === member.id);
            const incomeBreakdown = chartData.find((d) => d.memberId === member.id);
            const totalIncome = incomeBreakdown?.total ?? 0;
            return (
              <div
                key={member.id}
                className="overflow-hidden rounded-card border border-border bg-white shadow-card"
                style={{ borderLeftWidth: "4px", borderLeftColor: member.avatarColor }}
              >
                <div className="flex items-center gap-3 border-b border-border px-5 py-4">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {member.initials}
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--color-sidebar)]">
                      {member.name} <span className="font-normal text-muted"> {member.role}</span>
                    </p>
                    <p className="text-xs text-muted">
                      Ontario · {member.marginalTaxRate}% marginal rate
                    </p>
                  </div>
                </div>
                <div className="space-y-3 px-5 py-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">YTD Income</span>
                    <span className="font-mono font-medium">{formatCurrency(totalIncome)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Est. Tax</span>
                    <span className="font-mono">
                      {tax ? formatCurrency(tax.estimatedTaxLiability.total) : "—"}{" "}
                      {tax && (
                        <span className="text-muted">({tax.averageRate.toFixed(2)}% avg)</span>
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Tax Paid YTD</span>
                    <span className="font-mono">{tax ? formatCurrency(tax.taxPaidYTD) : "—"}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Tax Owing</span>
                    <span
                      className={`font-mono font-medium ${
                        (tax?.taxOwingBalance ?? 0) > 10000 ? "text-amber-600" : ""
                      }`}
                    >
                      {tax ? formatCurrency(tax.taxOwingBalance) : "—"}
                    </span>
                  </div>
                </div>
                <div className="space-y-2 border-t border-border px-5 py-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Net Worth</span>
                    <span className="font-mono text-base font-semibold text-[var(--color-sidebar)]">
                      {netWorth ? formatCurrency(netWorth.netWorth) : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">RRSP Room</span>
                    <span className={member.rrspRoom === 0 ? "font-mono text-muted" : "font-mono text-green-600"}>
                      {formatCurrency(member.rrspRoom)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">TFSA Room</span>
                    <span className="font-mono text-teal-600">{formatCurrency(member.tfsaRoom)}</span>
                  </div>
                </div>
                {/* Income breakdown mini bars */}
                {incomeBreakdown && totalIncome > 0 && (
                  <div className="border-t border-border px-5 py-3">
                    <p className="mb-2 text-xs font-medium text-muted">Income breakdown</p>
                    <div className="space-y-1.5">
                      {incomeBreakdown.employment > 0 && (
                        <MiniBar label="Employment" value={incomeBreakdown.employment} total={totalIncome} color={SEGMENT_COLORS.employment} />
                      )}
                      {incomeBreakdown.eligibleDividends > 0 && (
                        <MiniBar label="Dividends" value={incomeBreakdown.eligibleDividends} total={totalIncome} color={SEGMENT_COLORS.eligibleDividends} />
                      )}
                      {incomeBreakdown.capitalGains > 0 && (
                        <MiniBar label="Capital Gains" value={incomeBreakdown.capitalGains} total={totalIncome} color={SEGMENT_COLORS.capitalGains} />
                      )}
                      {incomeBreakdown.interest > 0 && (
                        <MiniBar label="Interest" value={incomeBreakdown.interest} total={totalIncome} color={SEGMENT_COLORS.interest} />
                      )}
                      {incomeBreakdown.trustDistributions > 0 && (
                        <MiniBar label="Trust" value={incomeBreakdown.trustDistributions} total={totalIncome} color={SEGMENT_COLORS.trustDistributions} />
                      )}
                      {incomeBreakdown.other > 0 && (
                        <MiniBar label="Other" value={incomeBreakdown.other} total={totalIncome} color={SEGMENT_COLORS.other} />
                      )}
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 border-t border-border p-4">
                  <Link
                    href={`/family/members/${member.id}?tab=income`}
                    className="rounded border border-primary bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/20"
                  >
                    Open Household Book
                  </Link>
                  <Link
                    href={`/family/members/${member.id}?tab=wealth-statement`}
                    className="rounded border border-border px-3 py-1.5 text-sm font-medium text-muted hover:bg-[var(--color-background)]"
                  >
                    View Wealth Statement
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Trust Distribution Planning */}
      <section className="mt-8 overflow-hidden rounded-card border border-border bg-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
            Trust Income Allocation — FY2026
          </h2>
          <Link
            href="/family/members/trust-allocation"
            className="text-sm font-medium text-primary hover:underline"
          >
            Manage Allocations →
          </Link>
        </div>
        {trustDist && (
          <>
            <div className="px-6 py-4">
              <p className="text-sm font-medium text-[var(--color-sidebar)]">
                {trustDist.trustName} — FY2026 Allocation
              </p>
              <p className="mt-1 text-sm text-muted">
                Total Trust Income: {formatCurrency(trustDist.totalTrustIncome)}
              </p>
              <ul className="mt-3 space-y-1 text-sm text-muted">
                <li>Margaret  Eligible Dividends  {formatCurrency(28000)}  20%</li>
                <li>Emma  Interest + Cap Gain  {formatCurrency(42400)}  30%</li>
                <li>James  Non-Eligible Div.  {formatCurrency(22000)}  16%</li>
                <li>Retained  {formatCurrency(trustDist.retained)}  {((trustDist.retained / trustDist.totalTrustIncome) * 100).toFixed(0)}%</li>
              </ul>
              <p className="mt-2 text-sm text-green-600 font-medium">
                Tax Saving vs. concentrated: {formatCurrency(trustDist.taxSavingVsConcentrated)}
              </p>
              <p className="text-xs text-muted">
                Resolution: ✓ Passed ({trustDist.resolutionDate})
              </p>
            </div>
            {trustDist.retained > 0 && (
              <div className="border-t border-amber-200 bg-amber-50/50 px-6 py-4">
                <p className="text-sm text-amber-800">
                  ⚠ {formatCurrency(trustDist.retained)} retained in trust will be taxed at the highest marginal
                  rate (53.53%). Consider allocating remaining income before December 31.
                </p>
                <Link
                  href="/family/members/trust-allocation"
                  className="mt-2 inline-block text-sm font-medium text-amber-700 hover:underline"
                >
                  Adjust Allocation →
                </Link>
              </div>
            )}
          </>
        )}
      </section>

      {/* Section 4: Salary/Dividend Mix */}
      <section className="mt-8 flex justify-end">
        <div className="w-full max-w-md overflow-hidden rounded-card border border-border bg-white p-5 shadow-card">
          <h2 className="font-display text-base font-semibold text-[var(--color-sidebar)]">
            Robert&apos;s Extraction Mix — FY2026
          </h2>
          <p className="mt-2 text-sm text-muted">
            Salary: {formatCurrency(salaryDiv.currentMix.salary)} (63%) | Dividends:{" "}
            {formatCurrency(salaryDiv.currentMix.eligibleDividends)} (37%)
          </p>
          <p className="mt-1 text-sm text-muted">
            Est. Total Tax: {formatCurrency(salaryDiv.scenarios.find((s) => s.id === salaryDiv.recommendation)?.totalTax ?? 85200)} · Effective Rate:{" "}
            {salaryDiv.scenarios.find((s) => s.id === salaryDiv.recommendation)?.effectiveRate ?? 37.37}%
          </p>
          <p className="mt-1 text-sm text-green-600 font-medium">Recommendation: ✓ Current mix is optimal</p>
          <p className="mt-1 text-xs text-muted">Last reviewed: {salaryDiv.lastReviewed}</p>
          <Link
            href="/family/members/mem_001?tab=optimizer"
            className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
          >
            View Optimizer →
          </Link>
        </div>
      </section>

      <section className="mt-8">
        <AIAssistantCard greeting="Household Books" placeholder="Ask about income, tax, or allocations…" pills={getPillsForPath("/family/members")} />
      </section>
    </div>
  );
}

function MiniBar({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? (value / total) * 100 : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="w-24 truncate text-xs text-muted">{label}</span>
      <div className="h-2 flex-1 min-w-0 rounded bg-[var(--color-background)]">
        <div
          className="h-full rounded"
          style={{ width: `${Math.min(100, pct)}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-16 shrink-0 text-right font-mono text-xs">
        {formatCurrency(value)} {pct.toFixed(1)}%
      </span>
    </div>
  );
}
