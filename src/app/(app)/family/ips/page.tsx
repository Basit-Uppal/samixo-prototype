"use client";

import { useState } from "react";
import { MOCK_PORTFOLIO, MOCK_IPS, MOCK_IPS_HISTORY } from "@/mock/mockInvestments";
import { useToast } from "@/components/Toast";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

const ALLOCATION_KEYS = ["publicEquities", "privateEquity", "realEstate", "fixedIncome"] as const;
const ALLOCATION_LABELS: Record<string, string> = {
  publicEquities: "Public Equities Allocation",
  privateEquity: "Private Equity Allocation",
  realEstate: "Real Estate Allocation",
  fixedIncome: "Fixed Income Allocation",
};

const COMPLIANCE_RULES: { policy: string; target: string; current: string; status: "ok" | "drift" | "breach"; drift: string }[] = [
  { policy: "Public Equities Allocation", target: "40%", current: "43.2%", status: "drift", drift: "+3.2%" },
  { policy: "Private Equity Allocation", target: "25%", current: "23.3%", status: "ok", drift: "-1.7%" },
  { policy: "Real Estate Allocation", target: "20%", current: "20.7%", status: "ok", drift: "+0.7%" },
  { policy: "Fixed Income Allocation", target: "15%", current: "12.8%", status: "ok", drift: "-2.2%" },
  { policy: "Max Single Manager (30%)", target: "≤30%", current: "33.7%", status: "breach", drift: "+3.7%" },
  { policy: "ESG Score Minimum", target: "≥60", current: "72", status: "ok", drift: "—" },
  { policy: "No Tobacco/Arms Exposure", target: "None", current: "None", status: "ok", drift: "—" },
];

export default function IPSMonitorPage() {
  const { show: showToast } = useToast();
  const [targetsExpanded, setTargetsExpanded] = useState(false);

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Investment Policy Statement Monitor</h1>
          <p className="mt-1 text-sm text-muted">{MOCK_IPS.documentName} — uploaded Sep 1, 2025</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => showToast("success", "Upload simulated")} className="rounded border border-primary bg-primary/10 px-4 py-2 text-sm font-medium text-primary">Upload New IPS</button>
          <button type="button" onClick={() => showToast("success", "Download started")} className="rounded border border-border bg-surface px-4 py-2 text-sm font-medium text-muted">Download IPS</button>
        </div>
      </div>

      <div className="mt-6 rounded-card border border-border bg-teal-50/50 p-4 shadow-card">
        <p className="font-medium text-[var(--color-sidebar)]">✨ WyzerLens has extracted your IPS and is monitoring compliance in real time.</p>
        <p className="mt-1 text-sm text-muted">Last checked: March 1, 2026 at 8:02 AM</p>
        <button type="button" onClick={() => setTargetsExpanded(!targetsExpanded)} className="mt-2 text-sm font-medium text-[var(--color-secondary)] hover:underline">View Extracted Targets ▾</button>
        {targetsExpanded && (
          <div className="mt-3 rounded-lg border border-border bg-surface p-3 text-sm">
            <p className="font-medium text-muted">Target allocations</p>
            <ul className="mt-2 space-y-1">
              {ALLOCATION_KEYS.map((k) => (
                <li key={k}>{ALLOCATION_LABELS[k]}: {MOCK_IPS.targetAllocations[k]}%</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Compliance Status</h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-border">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Policy Rule</th>
                <th className="px-4 py-3 font-medium">Target</th>
                <th className="px-4 py-3 font-medium">Current</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Drift</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {COMPLIANCE_RULES.map((r) => (
                <tr
                  key={r.policy}
                  className={
                    r.status === "breach" ? "bg-red-50" : r.status === "drift" ? "bg-amber-50" : "bg-surface"
                  }
                >
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{r.policy}</td>
                  <td className="px-4 py-3 font-mono text-muted">{r.target}</td>
                  <td className="px-4 py-3 font-mono">{r.current}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${r.status === "ok" ? "bg-green-100 text-green-800" : r.status === "drift" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"}`}>
                      {r.status === "ok" && "✓ OK"}
                      {r.status === "drift" && "⚠ Drift"}
                      {r.status === "breach" && "✗ Breach"}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-muted">{r.drift}</td>
                  <td className="px-4 py-3 text-right">
                    {r.status === "drift" && r.policy.includes("Public") && <button type="button" className="text-primary hover:underline">Rebalance</button>}
                    {r.status === "breach" && <button type="button" className="text-primary hover:underline">Review</button>}
                    {r.status === "ok" && "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Restrictions</h2>
        <ul className="mt-4 space-y-2">
          <li className="flex items-center gap-2 text-sm text-[var(--color-success)]">✓ No tobacco or arms sector exposure</li>
          <li className="flex items-center gap-2 text-sm text-[var(--color-success)]">✓ ESG minimum score: 60/100 — Current: 72</li>
          <li className="flex items-center gap-2 text-sm text-amber-600">⚠ Max 30% in any single manager — RBC at 33.7%</li>
          <li className="flex items-center gap-2 text-sm text-[var(--color-success)]">✓ No leverage above 1.5x</li>
        </ul>
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">IPS History</h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-border">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">IPS Version</th>
                <th className="px-4 py-3 font-medium">Upload Date</th>
                <th className="px-4 py-3 font-medium">Key Changes</th>
                <th className="px-4 py-3 font-medium">Uploaded By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {MOCK_IPS_HISTORY.map((h) => (
                <tr key={h.version} className="bg-surface">
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{h.version}</td>
                  <td className="px-4 py-3 text-muted">{h.uploadDate}</td>
                  <td className="px-4 py-3 text-muted">{h.keyChanges}</td>
                  <td className="px-4 py-3 text-muted">{h.uploadedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
