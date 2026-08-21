"use client";

import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { MOCK_PERFORMANCE_ATTRIBUTION, MOCK_ATTRIBUTION_EFFECTS } from "@/mock/mockInvestments";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

const PERIODS = ["QTD", "YTD", "1Y", "3Y", "5Y", "Inception"] as const;
const ENTITIES = ["All Entities", "Hartwell Holdings", "Hartwell Family Trust", "RH Real Estate LP"];

export default function PerformanceClient() {
  const [period, setPeriod] = useState<typeof PERIODS[number]>("YTD");
  const [entityFilter, setEntityFilter] = useState("All Entities");
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(["total", "entity", "assetClass", "manager"]));

  const toggleGroup = (g: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(g)) next.delete(g);
      else next.add(g);
      return next;
    });
  };

  const totalRow = MOCK_PERFORMANCE_ATTRIBUTION.find((r) => r.group === "total");
  const byEntity = MOCK_PERFORMANCE_ATTRIBUTION.filter((r) => r.group === "entity");
  const byAsset = MOCK_PERFORMANCE_ATTRIBUTION.filter((r) => r.group === "assetClass");
  const byManager = MOCK_PERFORMANCE_ATTRIBUTION.filter((r) => r.group === "manager");

  const barData = MOCK_ATTRIBUTION_EFFECTS.map((d) => ({
    ...d,
    allocationEffect: Math.round(d.allocationEffect * 100) / 100,
    selectionEffect: Math.round(d.selectionEffect * 100) / 100,
  }));

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Performance Attribution</h1>
          <p className="mt-1 text-sm text-muted">TWR and MWR analysis by entity, asset class, and manager</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-1">
            {PERIODS.map((p) => (
              <button key={p} type="button" onClick={() => setPeriod(p)} className={`rounded px-3 py-1 text-sm font-medium ${period === p ? "bg-primary text-white" : "bg-[var(--color-background)] text-muted"}`}>{p}</button>
            ))}
          </div>
          <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)} className="rounded-input border border-border bg-surface px-3 py-2 text-sm">
            {ENTITIES.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--color-background)] text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Entity / Manager</th>
              <th className="px-4 py-3 text-right font-medium">TWR</th>
              <th className="px-4 py-3 text-right font-medium">MWR</th>
              <th className="px-4 py-3 text-right font-medium">Benchmark</th>
              <th className="px-4 py-3 text-right font-medium">Alpha</th>
              <th className="px-4 py-3 text-right font-medium">Contributions</th>
              <th className="px-4 py-3 text-right font-medium">Distributions</th>
              <th className="px-4 py-3 text-right font-medium">Beginning NAV</th>
              <th className="px-4 py-3 text-right font-medium">Ending NAV</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {totalRow && (
              <tr className="bg-primary/5 font-semibold">
                <td className="px-4 py-3 text-[var(--color-sidebar)]">{totalRow.label}</td>
                <td className={`px-4 py-3 text-right font-mono ${totalRow.twr >= totalRow.benchmark ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>+{totalRow.twr}%</td>
                <td className={`px-4 py-3 text-right font-mono ${totalRow.mwr >= totalRow.benchmark ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>+{totalRow.mwr}%</td>
                <td className="px-4 py-3 text-right font-mono">+{totalRow.benchmark}%</td>
                <td className={`px-4 py-3 text-right font-mono ${totalRow.alpha >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>+{totalRow.alpha}%</td>
                <td className="px-4 py-3 text-right font-mono">{formatCAD(totalRow.contributions)}</td>
                <td className="px-4 py-3 text-right font-mono">{formatCAD(totalRow.distributions)}</td>
                <td className="px-4 py-3 text-right font-mono">{formatCAD(totalRow.beginningNAV)}</td>
                <td className="px-4 py-3 text-right font-mono">{formatCAD(totalRow.endingNAV)}</td>
              </tr>
            )}
            <tr>
              <td colSpan={9} className="px-4 py-1">
                <button type="button" onClick={() => toggleGroup("entity")} className="text-xs font-medium text-muted hover:text-[var(--color-sidebar)]">
                  {expandedGroups.has("entity") ? "▼" : "▶"} By Entity
                </button>
              </td>
            </tr>
            {expandedGroups.has("entity") && byEntity.map((r) => (
              <tr key={r.id} className="bg-surface">
                <td className="pl-8 pr-4 py-2 text-muted">{r.label}</td>
                <td className={`px-4 py-2 text-right font-mono ${r.twr >= r.benchmark ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>+{r.twr}%</td>
                <td className={`px-4 py-2 text-right font-mono ${r.mwr >= r.benchmark ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>+{r.mwr}%</td>
                <td className="px-4 py-2 text-right font-mono">+{r.benchmark}%</td>
                <td className={`px-4 py-2 text-right font-mono ${r.alpha >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>+{r.alpha}%</td>
                <td className="px-4 py-2 text-right font-mono">{formatCAD(r.contributions)}</td>
                <td className="px-4 py-2 text-right font-mono">{formatCAD(r.distributions)}</td>
                <td className="px-4 py-2 text-right font-mono">{formatCAD(r.beginningNAV)}</td>
                <td className="px-4 py-2 text-right font-mono">{formatCAD(r.endingNAV)}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={9} className="px-4 py-1">
                <button type="button" onClick={() => toggleGroup("assetClass")} className="text-xs font-medium text-muted hover:text-[var(--color-sidebar)]">
                  {expandedGroups.has("assetClass") ? "▼" : "▶"} By Asset Class
                </button>
              </td>
            </tr>
            {expandedGroups.has("assetClass") && byAsset.map((r) => (
              <tr key={r.id} className="bg-surface">
                <td className="pl-8 pr-4 py-2 text-muted">{r.label}</td>
                <td className={`px-4 py-2 text-right font-mono ${r.twr >= r.benchmark ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>+{r.twr}%</td>
                <td className={`px-4 py-2 text-right font-mono ${r.mwr >= r.benchmark ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>+{r.mwr}%</td>
                <td className="px-4 py-2 text-right font-mono">+{r.benchmark}%</td>
                <td className={`px-4 py-2 text-right font-mono ${r.alpha >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>{r.alpha >= 0 ? "+" : ""}{r.alpha}%</td>
                <td className="px-4 py-2 text-right font-mono">{formatCAD(r.contributions)}</td>
                <td className="px-4 py-2 text-right font-mono">{formatCAD(r.distributions)}</td>
                <td className="px-4 py-2 text-right font-mono">{formatCAD(r.beginningNAV)}</td>
                <td className="px-4 py-2 text-right font-mono">{formatCAD(r.endingNAV)}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={9} className="px-4 py-1">
                <button type="button" onClick={() => toggleGroup("manager")} className="text-xs font-medium text-muted hover:text-[var(--color-sidebar)]">
                  {expandedGroups.has("manager") ? "▼" : "▶"} By Manager
                </button>
              </td>
            </tr>
            {expandedGroups.has("manager") && byManager.map((r) => (
              <tr key={r.id} className="bg-surface">
                <td className="pl-8 pr-4 py-2 text-muted">{r.label}</td>
                <td className={`px-4 py-2 text-right font-mono ${r.twr >= r.benchmark ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>+{r.twr}%</td>
                <td className={`px-4 py-2 text-right font-mono ${r.mwr >= r.benchmark ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>+{r.mwr}%</td>
                <td className="px-4 py-2 text-right font-mono">+{r.benchmark}%</td>
                <td className={`px-4 py-2 text-right font-mono ${r.alpha >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>{r.alpha >= 0 ? "+" : ""}{r.alpha}%</td>
                <td className="px-4 py-2 text-right font-mono">{formatCAD(r.contributions)}</td>
                <td className="px-4 py-2 text-right font-mono">{formatCAD(r.distributions)}</td>
                <td className="px-4 py-2 text-right font-mono">{formatCAD(r.beginningNAV)}</td>
                <td className="px-4 py-2 text-right font-mono">{formatCAD(r.endingNAV)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Attribution: Allocation vs Selection Effect</h2>
        <div className="mt-4 h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E0DB" />
              <XAxis dataKey="assetClass" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
              <Tooltip formatter={(value: number | undefined) => [value != null ? `${value}%` : "", ""]} />
              <Legend />
              <Bar dataKey="allocationEffect" name="Allocation Effect" fill="#6B7280" radius={[4, 4, 0, 0]} />
              <Bar dataKey="selectionEffect" name="Selection Effect" fill="var(--color-secondary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
