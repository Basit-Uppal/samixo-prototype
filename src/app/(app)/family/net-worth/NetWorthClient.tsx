"use client";

import { useState, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  MOCK_NET_WORTH_YTD,
  MOCK_NET_WORTH_1M,
  MOCK_NET_WORTH_3M,
  MOCK_NET_WORTH_6M,
  MOCK_NET_WORTH_1Y,
  MOCK_NET_WORTH_3Y,
  MOCK_ENTITY_DONUT,
  MOCK_ASSET_CLASS_DONUT,
  MOCK_CURRENCY_DONUT,
  MOCK_BALANCE_SHEET,
  getDrilldownForLine,
  type NetWorthMonth,
  type BalanceSheetRow,
  type DrilldownRow,
} from "@/mock/mockNetWorth";
import { SlideOverPanel } from "@/components/SlideOverPanel";

const PERIODS = [
  { key: "1M", label: "1M", data: MOCK_NET_WORTH_1M },
  { key: "3M", label: "3M", data: MOCK_NET_WORTH_3M },
  { key: "6M", label: "6M", data: MOCK_NET_WORTH_6M },
  { key: "YTD", label: "YTD", data: MOCK_NET_WORTH_YTD },
  { key: "1Y", label: "1Y", data: MOCK_NET_WORTH_1Y },
  { key: "3Y", label: "3Y", data: MOCK_NET_WORTH_3Y },
] as const;

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function formatNeg(n: number): string {
  if (n < 0) return `(${formatCAD(-n)})`;
  return formatCAD(n);
}

export default function NetWorthClient() {
  const [periodKey, setPeriodKey] = useState<typeof PERIODS[number]["key"]>("YTD");
  const [balanceView, setBalanceView] = useState<"consolidated" | string>("consolidated");
  const [drilldown, setDrilldown] = useState<{
    open: boolean;
    title: string;
    rows: DrilldownRow[];
  }>({ open: false, title: "", rows: [] });
  const [asOfDate, setAsOfDate] = useState("2026-03-01");

  const chartData = useMemo(
    () => PERIODS.find((p) => p.key === periodKey)?.data ?? MOCK_NET_WORTH_YTD,
    [periodKey]
  );

  const handleDrilldown = (row: BalanceSheetRow) => {
    if (!row.drilldownId || row.amount === 0) return;
    const rows = getDrilldownForLine(row.drilldownId);
    setDrilldown({ open: true, title: row.label, rows });
  };

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
            Consolidated Net Worth
          </h1>
          <p className="mt-1 text-sm text-muted">
            Real-time view across all entities as of March 1, 2026
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
          >
            Export Report
          </button>
          <select
            value={asOfDate}
            onChange={(e) => setAsOfDate(e.target.value)}
            className="rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="2026-03-01">Mar 1, 2026</option>
            <option value="2026-02-01">Feb 1, 2026</option>
            <option value="2026-01-01">Jan 1, 2026</option>
          </select>
        </div>
      </div>

      {/* Hero: Net Worth Trend */}
      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <div className="mb-4 flex flex-wrap gap-2">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPeriodKey(p.key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                periodKey === p.key
                  ? "bg-primary text-white"
                  : "border border-border bg-background text-muted hover:bg-[var(--color-background)]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 8, right: 8, left: 8, bottom: 24 }}
            >
              <defs>
                <linearGradient id="netWorthFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0D9488" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#0D9488" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11 }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => `$${v / 1_000_000}M`}
                tickLine={false}
              />
              <Tooltip
                formatter={(value: number | undefined) => [value != null ? formatCAD(value) : "", "Net Worth"]}
                labelFormatter={(label) => label}
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const val = payload[0].value as number;
                  const idx = chartData.findIndex((d) => d.label === label);
                  const prior = idx > 0 ? chartData[idx - 1].value : val;
                  const change = val - prior;
                  const pct = prior > 0 ? ((change / prior) * 100).toFixed(1) : "0";
                  return (
                    <div className="rounded-lg border border-border bg-surface px-3 py-2 shadow-card">
                      <p className="font-medium text-[var(--color-sidebar)]">{label}</p>
                      <p className="font-mono text-sm">Net Worth: {formatCAD(val)}</p>
                      {idx > 0 && (
                        <p className="text-xs text-[var(--color-success)]">
                          Change from prior: ▲ {formatCAD(change)} (+{pct}%)
                        </p>
                      )}
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#0D9488"
                strokeWidth={2}
                fill="url(#netWorthFill)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Three donuts */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h3 className="text-sm font-semibold text-[var(--color-sidebar)]">
            By Entity
          </h3>
          <div className="mx-auto mt-4 h-[180px] w-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={MOCK_ENTITY_DONUT}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={1}
                  label={({ percent }) => `${percent}%`}
                >
                  {MOCK_ENTITY_DONUT.map((entry, i) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 space-y-0.5 text-xs text-muted">
            {MOCK_ENTITY_DONUT.map((entry) => (
              <li key={entry.name} className="flex items-center gap-1.5">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name} — {formatCAD(entry.value)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h3 className="text-sm font-semibold text-[var(--color-sidebar)]">
            By Asset Class
          </h3>
          <div className="mx-auto mt-4 h-[180px] w-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={MOCK_ASSET_CLASS_DONUT}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={1}
                  label={({ percent }) => `${percent}%`}
                >
                  {MOCK_ASSET_CLASS_DONUT.map((entry, i) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 space-y-0.5 text-xs text-muted">
            {MOCK_ASSET_CLASS_DONUT.map((entry) => (
              <li key={entry.name} className="flex items-center gap-1.5">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name} — {formatCAD(entry.value)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h3 className="text-sm font-semibold text-[var(--color-sidebar)]">
            By Currency
          </h3>
          <div className="mx-auto mt-4 h-[180px] w-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={MOCK_CURRENCY_DONUT}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={1}
                  label={({ percent }) => `${percent}%`}
                >
                  {MOCK_CURRENCY_DONUT.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 space-y-0.5 text-xs text-muted">
            {MOCK_CURRENCY_DONUT.map((entry) => (
              <li key={entry.name} className="flex items-center gap-1.5">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name} — {formatCAD(entry.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Balance Sheet */}
      <div className="mt-8 rounded-card border border-border bg-surface shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
            Consolidated Balance Sheet — March 1, 2026
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-muted hover:bg-[var(--color-background)]"
            >
              Download PDF
            </button>
            <button
              type="button"
              className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-muted hover:bg-[var(--color-background)]"
            >
              Export XLSX
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-6 py-2">
          <span className="text-sm text-muted">View:</span>
          <button
            type="button"
            onClick={() => setBalanceView("consolidated")}
            className={`rounded px-2 py-1 text-sm ${
              balanceView === "consolidated"
                ? "bg-primary/10 font-medium text-primary"
                : "text-muted hover:bg-[var(--color-background)]"
            }`}
          >
            Consolidated
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setBalanceView("entity")}
              className={`rounded px-2 py-1 text-sm ${
                balanceView !== "consolidated"
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted hover:bg-[var(--color-background)]"
              }`}
            >
              By Entity
            </button>
            <select
              value={balanceView === "consolidated" ? "" : balanceView}
              onChange={(e) => setBalanceView(e.target.value || "consolidated")}
              className="rounded-input border border-border bg-surface px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select entity</option>
              {MOCK_ENTITY_DONUT.map((e) => (
                <option key={e.name} value={e.name}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <tbody className="divide-y divide-border">
              {MOCK_BALANCE_SHEET.map((row) => {
                const isSection = row.type === "section";
                const isTotal = row.type === "total";
                const isSub = row.level === 2;
                const hasDrill = row.drilldownId && row.amount !== 0;
                return (
                  <tr
                    key={row.id}
                    className={
                      isSection
                        ? "bg-[var(--color-background)] font-semibold text-[var(--color-sidebar)]"
                        : isTotal
                        ? "border-t-2 border-border font-semibold"
                        : isSub
                        ? "bg-surface"
                        : "bg-surface"
                    }
                  >
                    <td
                      className="px-6 py-2 font-mono text-[var(--color-sidebar)]"
                      style={{
                        paddingLeft: row.level * 16 + 24,
                        fontWeight: isSection || isTotal ? 600 : 400,
                      }}
                    >
                      {row.label}
                    </td>
                    <td className="w-40 py-2 text-right font-mono text-[var(--color-sidebar)]">
                      {row.amount !== 0 ? (
                        hasDrill ? (
                          <button
                            type="button"
                            onClick={() => handleDrilldown(row)}
                            className="text-primary hover:underline"
                          >
                            {row.amount < 0 ? formatNeg(row.amount) : formatCAD(row.amount)}
                          </button>
                        ) : (
                          <span className={row.amount < 0 ? "text-[var(--color-danger)]" : ""}>
                            {formatNeg(row.amount)}
                          </span>
                        )
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="border-t border-border px-6 py-2">
          <a
            href="/family/tax"
            className="text-sm font-medium text-primary hover:underline"
          >
            View Full Tax Dashboard →
          </a>
        </div>
      </div>

      <SlideOverPanel
        open={drilldown.open}
        onClose={() => setDrilldown((d) => ({ ...d, open: false }))}
        title={`${drilldown.title} — by Entity`}
      >
        <div className="px-6 py-4">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted">
                <th className="pb-2 font-medium">Entity</th>
                <th className="pb-2 text-right font-medium">Amount</th>
                <th className="pb-2 text-right font-medium">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {drilldown.rows.map((r) => (
                <tr key={r.entity}>
                  <td className="py-2 text-[var(--color-sidebar)]">{r.entity}</td>
                  <td className="py-2 text-right font-mono">{formatCAD(r.amount)}</td>
                  <td className="py-2 text-right font-mono text-muted">{r.percent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SlideOverPanel>
    </div>
  );
}
