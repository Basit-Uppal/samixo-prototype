"use client";

import { useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  MOCK_PORTFOLIO,
  MOCK_PERFORMANCE_MONTHLY,
  MOCK_UPCOMING_CAPITAL_CALLS,
} from "@/mock/mockInvestments";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

const ALLOCATION_COLORS = ["#1D4ED8", "#0D9488", "#D97706", "#6B7280"];
const ALLOCATION_KEYS = ["publicEquities", "privateEquity", "realEstate", "fixedIncome"] as const;
const ALLOCATION_LABELS: Record<string, string> = {
  publicEquities: "Public Equities",
  privateEquity: "Private Equity",
  realEstate: "Real Estate",
  fixedIncome: "Fixed Income",
};

export default function InvestmentsClient() {
  const { show: showToast } = useToast();
  const [capitalCalls, setCapitalCalls] = useState(() => deepClone(MOCK_UPCOMING_CAPITAL_CALLS));
  const [approveCall, setApproveCall] = useState<typeof capitalCalls[0] | null>(null);
  const [periodKey, setPeriodKey] = useState<"1Y" | "2Y" | "Inception">("1Y");

  const p = MOCK_PORTFOLIO;
  const alpha = p.ytdReturn - p.benchmarkReturn;
  const nextCapCallTotal = capitalCalls.filter((c) => c.status === "Pending").reduce((s, c) => s + c.amount, 0);

  const pieData = ALLOCATION_KEYS.map((k, i) => ({
    name: ALLOCATION_LABELS[k],
    value: p.allocation[k].value,
    fill: ALLOCATION_COLORS[i],
  }));

  const handleApproveCall = () => {
    if (!approveCall) return;
    setCapitalCalls((prev) => prev.map((c) => (c.id === approveCall.id ? { ...c, status: "Approved" } : c)));
    setApproveCall(null);
    showToast("success", "Capital call approved and wire scheduled.");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Investment Overview</h1>
        <p className="mt-1 text-sm text-muted">Consolidated portfolio — {formatCAD(p.totalFMV)} AUM · As of March 1, 2026</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Total AUM</p>
          <p className="font-mono text-xl font-semibold">{formatCAD(p.totalFMV)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">YTD Return</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-success)]">+{p.ytdReturn}% <span className="text-sm font-normal text-muted">vs benchmark +{p.benchmarkReturn}%</span></p>
          <p className="text-xs text-[var(--color-success)]">+{alpha.toFixed(1)}% alpha</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Unrealized Gains</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-success)]">{formatCAD(1_840_000)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Next Capital Call</p>
          <p className="font-mono text-xl font-semibold">{formatCAD(nextCapCallTotal)} <span className="text-sm font-normal text-amber-600">due Mar 15</span></p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[55%_1fr]">
        <div className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Allocation</h2>
          <div className="mt-4 h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} label={({ name, value }) => `${name} ${((value / p.totalFMV) * 100).toFixed(1)}%`}>
                  {pieData.map((entry, i) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number | undefined) => [value != null ? formatCAD(value) : "", "Value"]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-4 space-y-1 text-sm text-muted">
            {ALLOCATION_KEYS.map((k, i) => {
              const a = p.allocation[k];
              const drift = a.actual - a.target;
              const driftOver = Math.abs(drift) > 5;
              return (
                <li key={k} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: ALLOCATION_COLORS[i] }} />
                    {ALLOCATION_LABELS[k]} · target {a.target}% · actual {a.actual}%
                  </span>
                  {driftOver && <span className="text-amber-600">⚠ drift</span>}
                </li>
              );
            })}
          </ul>
          <div className="mt-4 overflow-hidden rounded-lg border border-border">
            <table className="min-w-full text-sm">
              <thead className="bg-[var(--color-background)] text-xs text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium text-left">Asset Class</th>
                  <th className="px-3 py-2 font-medium text-right">Target %</th>
                  <th className="px-3 py-2 font-medium text-right">Actual %</th>
                  <th className="px-3 py-2 font-medium text-right">Actual $</th>
                  <th className="px-3 py-2 font-medium text-right">Drift</th>
                  <th className="px-3 py-2 font-medium text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ALLOCATION_KEYS.map((k) => {
                  const a = p.allocation[k];
                  const drift = a.actual - a.target;
                  const over = Math.abs(drift) > 5;
                  return (
                    <tr key={k}>
                      <td className="px-3 py-2 font-medium text-[var(--color-sidebar)]">{ALLOCATION_LABELS[k]}</td>
                      <td className="px-3 py-2 text-right font-mono">{a.target}%</td>
                      <td className="px-3 py-2 text-right font-mono">{a.actual}%</td>
                      <td className="px-3 py-2 text-right font-mono">{formatCAD(a.value)}</td>
                      <td className="px-3 py-2 text-right font-mono">{drift >= 0 ? "+" : ""}{drift.toFixed(1)}%</td>
                      <td className="px-3 py-2">{over ? <span className="text-amber-600">⚠ Over</span> : <span className="text-[var(--color-success)]">✓ OK</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Managers</h2>
          <div className="mt-4 overflow-hidden rounded-lg border border-border">
            <table className="min-w-full text-sm">
              <thead className="bg-[var(--color-background)] text-xs text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium text-left">Manager Name</th>
                  <th className="px-3 py-2 font-medium text-right">AUM</th>
                  <th className="px-3 py-2 font-medium text-right">% of Portfolio</th>
                  <th className="px-3 py-2 font-medium text-right">YTD Return</th>
                  <th className="px-3 py-2 font-medium text-right">vs Benchmark</th>
                  <th className="px-3 py-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {p.managers.map((m) => {
                  const pct = ((m.aum / p.totalFMV) * 100).toFixed(1);
                  const vs = m.ytdReturn - p.benchmarkReturn;
                  return (
                    <tr key={m.name}>
                      <td className="px-3 py-2 font-medium text-[var(--color-sidebar)]">{m.name}</td>
                      <td className="px-3 py-2 text-right font-mono">{formatCAD(m.aum)}</td>
                      <td className="px-3 py-2 text-right font-mono">{pct}%</td>
                      <td className="px-3 py-2 text-right font-mono text-[var(--color-success)]">+{m.ytdReturn}%</td>
                      <td className="px-3 py-2 text-right font-mono">{vs >= 0 ? "+" : ""}{vs.toFixed(1)}%</td>
                      <td className="px-3 py-2 text-right"><button type="button" className="text-primary hover:underline">View Manager Report</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Performance</h2>
          <div className="flex gap-2">
            {(["1Y", "2Y", "Inception"] as const).map((k) => (
              <button key={k} type="button" onClick={() => setPeriodKey(k)} className={`rounded px-3 py-1 text-sm font-medium ${periodKey === k ? "bg-primary text-white" : "bg-[var(--color-background)] text-muted"}`}>{k}</button>
            ))}
          </div>
        </div>
        <div className="mt-4 h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOCK_PERFORMANCE_MONTHLY} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E0DB" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
              <Tooltip formatter={(value: number | undefined) => [value != null ? `${value}%` : "", ""]} labelFormatter={(l) => l} />
              <Legend />
              <Line type="monotone" dataKey="portfolio" name="Portfolio" stroke="var(--color-secondary)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="benchmark" name="Benchmark" stroke="#9CA3AF" strokeWidth={2} strokeDasharray="5 5" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Upcoming Capital Calls</h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-border">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="px-3 py-2 font-medium text-left">Fund Name</th>
                <th className="px-3 py-2 font-medium text-right">Amount</th>
                <th className="px-3 py-2 font-medium text-left">Due Date</th>
                <th className="px-3 py-2 font-medium text-left">Notice Status</th>
                <th className="px-3 py-2 font-medium text-left">Entity</th>
                <th className="px-3 py-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {capitalCalls.map((c) => (
                <tr key={c.id}>
                  <td className="px-3 py-2 font-medium text-[var(--color-sidebar)]">{c.fundName}</td>
                  <td className="px-3 py-2 text-right font-mono">{formatCAD(c.amount)}</td>
                  <td className="px-3 py-2 text-muted">{c.dueDate}</td>
                  <td className="px-3 py-2 text-muted">{c.noticeStatus}</td>
                  <td className="px-3 py-2 text-muted">{c.entity}</td>
                  <td className="px-3 py-2 text-right">
                    {c.status === "Pending" && <button type="button" onClick={() => setApproveCall(c)} className="text-primary hover:underline">Approve</button>}
                    {c.status === "Approved" && <span className="text-[var(--color-success)]">Approved</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!approveCall}
        onClose={() => setApproveCall(null)}
        onConfirm={handleApproveCall}
        title={approveCall ? `Capital Call — ${approveCall.fundName}` : ""}
        message={approveCall ? `Amount: ${formatCAD(approveCall.amount)}. Due: ${approveCall.dueDate}. From: ${approveCall.entity} RBC Account ***4821.` : ""}
        confirmLabel="Approve & Schedule Wire"
        confirmStyle="primary"
      />
    </div>
  );
}
