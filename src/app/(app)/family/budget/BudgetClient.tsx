"use client";

import React, { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, LineChart, Line, CartesianGrid } from "recharts";
import {
  MOCK_BUDGET,
  MOCK_MONTHLY_SPEND,
  getBudgetCategoryChartData,
  type BudgetSubCategory,
} from "@/mock/mockBudget";
import { mockFamilyMembers } from "@/mock/mockHouseholdBooks";

const YTD_MONTHS = 2;
const ytdBudget = (annual: number) => (annual / 12) * YTD_MONTHS;

function formatCAD(n: number): string {
  return `$${(n / 1000).toFixed(0)}K`;
}

function formatCADFull(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function varianceClass(variance: number, budget: number): string {
  if (budget <= 0) return "text-muted";
  const pct = (variance / budget) * 100;
  if (variance <= 0) return "text-[var(--color-success)]";
  if (pct <= 10) return "text-amber-600";
  return "text-[var(--color-danger)]";
}

function varianceRowClass(variance: number, budget: number): string {
  if (budget <= 0) return "";
  const pct = (variance / budget) * 100;
  if (variance <= 0) return "";
  if (pct > 10) return "bg-red-50";
  return "";
}

const PERSONAL_LIFESTYLE_ID = "b_006";

export default function BudgetClient() {
  const [budget] = useState(() => MOCK_BUDGET);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(["b_001"]));
  const [memberFilter, setMemberFilter] = useState<string>("all");

  const ytdBudgetTotal = useMemo(() => (budget.totalAnnualBudget / 12) * YTD_MONTHS, [budget]);
  const variance = budget.totalYTDActual - ytdBudgetTotal;
  const burnRateAnnual = budget.totalYTDActual > 0 ? (budget.totalYTDActual / YTD_MONTHS) * 12 : 0;

  const barData = useMemo(() => getBudgetCategoryChartData(budget), [budget]);
  const lineData = useMemo(() => MOCK_MONTHLY_SPEND.map((d) => ({ ...d, actual: d.actual ?? undefined })), []);

  const filteredCategories = useMemo(() => {
    if (memberFilter === "all") return budget.categories;
    return budget.categories.filter((c) => c.id === PERSONAL_LIFESTYLE_ID);
  }, [budget.categories, memberFilter]);

  const toggleCategory = (id: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const alerts = useMemo(() => {
    const list: { category: string; message: string; pct: number }[] = [];
    budget.categories.forEach((cat) => {
      const annual = cat.subCategories.reduce((s, sub) => s + sub.annual, 0);
      const actual = cat.subCategories.reduce((s, sub) => s + sub.ytdActual, 0);
      const ytdB = ytdBudget(annual);
      if (ytdB <= 0) return;
      const pct = (actual / ytdB) * 100;
      if (pct > 110) {
        list.push({
          category: cat.category,
          message: `${cat.category} is ${Math.round(pct)}% of YTD budget (${formatCADFull(actual)} actual vs ${formatCADFull(ytdB)} pro-rated budget)`,
          pct,
        });
      }
    });
    return list.slice(0, 2);
  }, [budget]);

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
            Budget vs. Actual
          </h1>
          <p className="mt-1 text-sm text-muted">
            FY{budget.year} · As of March 1, {budget.year} (YTD: {YTD_MONTHS} months)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select className="rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
            <option>Year: {budget.year}</option>
          </select>
          <select value={memberFilter} onChange={(e) => setMemberFilter(e.target.value)} className="rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" title="Filter Personal & Lifestyle by family member">
            <option value="all">Member: All</option>
            {mockFamilyMembers.map((m) => (
              <option key={m.id} value={m.id}>Member: {m.shortName}</option>
            ))}
          </select>
          <button type="button" className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">
            Edit Budget
          </button>
          <button type="button" className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">
            Export
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="text-sm font-semibold text-[var(--color-sidebar)]">Summary</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-5">
          <div>
            <p className="text-xs text-muted">Annual Budget</p>
            <p className="font-mono text-lg font-semibold text-[var(--color-sidebar)]">{formatCADFull(budget.totalAnnualBudget)}</p>
          </div>
          <div>
            <p className="text-xs text-muted">YTD Budget (pro-rated 2/12)</p>
            <p className="font-mono text-lg font-semibold text-[var(--color-sidebar)]">{formatCADFull(ytdBudgetTotal)}</p>
          </div>
          <div>
            <p className="text-xs text-muted">YTD Actual</p>
            <p className="font-mono text-lg font-semibold text-[var(--color-sidebar)]">{formatCADFull(budget.totalYTDActual)}</p>
          </div>
          <div>
            <p className="text-xs text-muted">YTD Variance</p>
            <p className={`font-mono text-lg font-semibold ${variance > 0 ? "text-[var(--color-danger)]" : "text-[var(--color-success)]"}`}>
              {variance > 0 ? "(" : ""}{formatCADFull(Math.abs(variance))}{variance > 0 ? ")" : ""} {variance > 0 ? "OVER" : "under"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted">Burn rate</p>
            <p className="font-mono text-sm text-muted">on pace for {formatCADFull(burnRateAnnual)} annual vs {formatCADFull(budget.totalAnnualBudget)} budget</p>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="w-16">Budget</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full bg-blue-500"
                style={{ width: `${Math.min(100, (ytdBudgetTotal / budget.totalAnnualBudget) * 100)}%` }}
              />
            </div>
            <span className="font-mono">{formatCAD(ytdBudgetTotal)} of {formatCAD(budget.totalAnnualBudget / 1000)}M</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="w-16">Actual</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
              <div
                className={`h-full ${budget.totalYTDActual > ytdBudgetTotal ? "bg-red-500" : "bg-[var(--color-secondary)]"}`}
                style={{ width: `${Math.min(100, (budget.totalYTDActual / budget.totalAnnualBudget) * 100)}%` }}
              />
            </div>
            <span className="font-mono">{formatCAD(budget.totalYTDActual)} of {formatCAD(budget.totalAnnualBudget / 1000)}M</span>
          </div>
        </div>
      </div>

      {memberFilter !== "all" && (
        <p className="mt-6 text-sm text-muted">
          Showing Personal &amp; Lifestyle linked to {mockFamilyMembers.find((m) => m.id === memberFilter)?.shortName ?? "member"}. <button type="button" onClick={() => setMemberFilter("all")} className="text-primary hover:underline">Show all categories</button>
        </p>
      )}
      <div className="mt-8 overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--color-background)] text-xs font-medium uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Annual Budget</th>
              <th className="px-4 py-3 text-right">YTD Budget</th>
              <th className="px-4 py-3 text-right">YTD Actual</th>
              <th className="px-4 py-3 text-right">Variance</th>
              <th className="px-4 py-3 text-right">Variance %</th>
              <th className="px-4 py-3 w-32">Pace</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredCategories.map((cat) => {
              const catAnnual = cat.subCategories.reduce((s, sub) => s + sub.annual, 0);
              const catActual = cat.subCategories.reduce((s, sub) => s + sub.ytdActual, 0);
              const catYtdB = ytdBudget(catAnnual);
              const catVar = catActual - catYtdB;
              const catVarPct = catYtdB > 0 ? (catVar / catYtdB) * 100 : 0;
              const isExpanded = expandedCategories.has(cat.id);
              return (
                <React.Fragment key={cat.id}>
                  <tr
                    className="cursor-pointer bg-[var(--color-background)] font-semibold text-[var(--color-sidebar)] hover:bg-gray-100"
                    onClick={() => toggleCategory(cat.id)}
                  >
                    <td className="px-4 py-2">{isExpanded ? "▾" : "▸"} {cat.category}</td>
                    <td className="px-4 py-2 text-right font-mono">{formatCADFull(catAnnual)}</td>
                    <td className="px-4 py-2 text-right font-mono">{formatCADFull(catYtdB)}</td>
                    <td className="px-4 py-2 text-right font-mono">{formatCADFull(catActual)}</td>
                    <td className={`px-4 py-2 text-right font-mono ${varianceClass(catVar, catYtdB)}`}>
                      {catVar >= 0 ? "(" : ""}{formatCADFull(Math.abs(catVar))}{catVar >= 0 ? ")" : ""}
                    </td>
                    <td className={`px-4 py-2 text-right font-mono ${varianceClass(catVar, catYtdB)}`}>
                      {catVarPct >= 0 ? "+" : ""}{catVarPct.toFixed(1)}%
                    </td>
                    <td className="px-4 py-2">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                        <div
                          className={`h-full ${catActual > catYtdB ? "bg-red-400" : "bg-[var(--color-secondary)]"}`}
                          style={{ width: `${Math.min(100, (catActual / (catYtdB || 1)) * 50)}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                  {isExpanded &&
                    cat.subCategories.map((sub: BudgetSubCategory) => {
                      const subYtdB = ytdBudget(sub.annual);
                      const subVar = sub.ytdActual - subYtdB;
                      const subVarPct = subYtdB > 0 ? (subVar / subYtdB) * 100 : 0;
                      return (
                        <tr key={sub.name} className={varianceRowClass(subVar, subYtdB)}>
                          <td className="pl-12 pr-4 py-1.5 text-muted">{sub.name}</td>
                          <td className="px-4 py-1.5 text-right font-mono text-muted">{formatCADFull(sub.annual)}</td>
                          <td className="px-4 py-1.5 text-right font-mono text-muted">{formatCADFull(subYtdB)}</td>
                          <td className="px-4 py-1.5 text-right font-mono">{formatCADFull(sub.ytdActual)}</td>
                          <td className={`px-4 py-1.5 text-right font-mono ${varianceClass(subVar, subYtdB)}`}>
                            {subVar >= 0 ? "(" : ""}{formatCADFull(Math.abs(subVar))}{subVar >= 0 ? ")" : ""}
                          </td>
                          <td className={`px-4 py-1.5 text-right font-mono ${varianceClass(subVar, subYtdB)}`}>
                            {subVarPct >= 0 ? "+" : ""}{subVarPct.toFixed(1)}%
                          </td>
                          <td className="px-4 py-1.5">
                            <div className="h-1 w-full overflow-hidden rounded-full bg-gray-200">
                              <div
                                className={`h-full ${sub.ytdActual > subYtdB ? "bg-red-400" : "bg-[var(--color-secondary)]"}`}
                                style={{ width: `${Math.min(100, (sub.ytdActual / (subYtdB || 1)) * 50)}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </React.Fragment>
              );
            })}
            <tr className="border-t-2 border-border bg-[var(--color-background)] font-semibold">
              <td className="px-4 py-3">Grand Total</td>
              <td className="px-4 py-3 text-right font-mono">{formatCADFull(budget.totalAnnualBudget)}</td>
              <td className="px-4 py-3 text-right font-mono">{formatCADFull(ytdBudgetTotal)}</td>
              <td className="px-4 py-3 text-right font-mono">{formatCADFull(budget.totalYTDActual)}</td>
              <td className={`px-4 py-3 text-right font-mono ${varianceClass(variance, ytdBudgetTotal)}`}>
                {variance >= 0 ? "(" : ""}{formatCADFull(Math.abs(variance))}{variance >= 0 ? ")" : ""}
              </td>
              <td className="px-4 py-3 text-right font-mono">—</td>
              <td className="px-4 py-3" />
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h3 className="text-sm font-semibold text-[var(--color-sidebar)]">Budget vs. Actual by Category</h3>
          <div className="mt-4 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 8, left: 8, bottom: 24 }}>
                <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v}K`} />
                <Tooltip formatter={(v: number | undefined) => [v != null ? formatCAD(v * 1000) : "", ""]} labelFormatter={(l) => l} />
                <Legend />
                <Bar dataKey="budget" name="YTD Budget" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="YTD Actual" fill="#0D9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h3 className="text-sm font-semibold text-[var(--color-sidebar)]">Monthly Spend Trend (YTD)</h3>
          <div className="mt-4 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 8, right: 8, left: 8, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E0DB" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v / 1000}K`} />
                <Tooltip formatter={(v: number | undefined) => [v != null ? formatCADFull(v) : "", ""]} />
                <Legend />
                <Line type="monotone" dataKey="budget" name="Budget" stroke="#1D4ED8" strokeDasharray="4 4" dot={{ r: 3 }} />
                <Line type="monotone" dataKey="actual" name="Actual" stroke="#0D9488" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="mt-8 rounded-card border border-amber-200 bg-amber-50/50 p-6 shadow-card">
          <h3 className="font-semibold text-amber-900">⚠ Budget Alerts ({alerts.length})</h3>
          <ul className="mt-3 space-y-2">
            {alerts.map((a) => (
              <li key={a.category} className="flex flex-wrap items-center gap-2 text-sm text-amber-800">
                <span>· {a.message}</span>
                <button type="button" className="text-primary hover:underline">View Transactions</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
