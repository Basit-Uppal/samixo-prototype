"use client";

import { MOCK_COMPLIANCE_FILINGS } from "@/mock/mockTaxData";

function getStatusClass(s: string): string {
  switch (s) {
    case "Complete": return "bg-green-100 text-green-800";
    case "In Progress": return "bg-amber-100 text-amber-800";
    case "Pending": return "bg-blue-100 text-blue-800";
    case "Not Started": return "bg-gray-100 text-gray-700";
    case "Overdue": return "bg-red-100 text-red-800";
    case "N/A": return "bg-gray-100 text-gray-500";
    default: return "bg-gray-100 text-gray-700";
  }
}

function getDeadlineClass(deadline: string): string {
  if (deadline === "On file" || deadline === "Annual") return "text-muted";
  const d = new Date(deadline);
  const now = new Date();
  const days = Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (days < 0) return "text-[var(--color-danger)] font-medium";
  if (days <= 14) return "text-[var(--color-danger)]";
  if (days <= 30) return "text-amber-600";
  return "text-muted";
}

export default function CrossBorderCompliancePage() {
  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Cross-Border Compliance</h1>
          <p className="mt-1 text-sm text-muted">Filing obligations tracker across Canadian and international entities</p>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <table className="min-w-full text-left text-sm">
          <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Filing</th>
              <th className="px-4 py-3 font-medium">Description</th>
              <th className="px-4 py-3 font-medium">Entity</th>
              <th className="px-4 py-3 font-medium">Jurisdiction</th>
              <th className={`px-4 py-3 font-medium ${getDeadlineClass("2026-04-30")}`}>Deadline</th>
              <th className="px-4 py-3 font-medium">Threshold</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Documents</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {MOCK_COMPLIANCE_FILINGS.map((row) => (
              <tr key={row.id} className="bg-surface">
                <td className="px-4 py-3 font-mono font-medium text-[var(--color-sidebar)]">{row.filing}</td>
                <td className="px-4 py-3 text-muted">{row.description}</td>
                <td className="px-4 py-3 text-muted">{row.entity}</td>
                <td className="px-4 py-3 text-muted">{row.jurisdiction}</td>
                <td className={`px-4 py-3 font-mono ${getDeadlineClass(row.deadline)}`}>{row.deadline}</td>
                <td className="px-4 py-3 text-muted">{row.threshold}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${getStatusClass(row.status)}`}>{row.status}</span></td>
                <td className="px-4 py-3 text-muted">{row.documents} docs</td>
                <td className="px-4 py-3 text-right">
                  {(row.status === "In Progress" || row.status === "Pending") && <button type="button" className="text-primary hover:underline">Review</button>}
                  {row.status === "Not Started" && <button type="button" className="text-primary hover:underline">Start</button>}
                  {row.status === "Complete" && <button type="button" className="text-primary hover:underline">View</button>}
                  {row.status === "N/A" && <button type="button" className="text-muted hover:underline">Assess</button>}
                  <button type="button" className="ml-2 text-muted hover:underline">+ Upload</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Deadline Calendar</h2>
        <p className="mt-1 text-sm text-muted">Filing deadlines by month (next 90 days)</p>
        <div className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-4">
          <div className="rounded-lg border border-border p-4">
            <p className="font-mono text-sm font-medium text-[var(--color-sidebar)]">Mar 31</p>
            <p className="mt-1 text-xs text-muted">2 filings</p>
            <div className="mt-2 flex gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" title="T3 Return" />
              <span className="h-2 w-2 rounded-full bg-amber-500" title="T5013" />
            </div>
          </div>
          <div className="rounded-lg border border-border p-4">
            <p className="font-mono text-sm font-medium text-[var(--color-sidebar)]">Apr 15</p>
            <p className="mt-1 text-xs text-muted">3 filings</p>
            <div className="mt-2 flex gap-1">
              <span className="h-2 w-2 rounded-full bg-blue-500" title="FBAR" />
              <span className="h-2 w-2 rounded-full bg-blue-500" title="Form 8938" />
              <span className="h-2 w-2 rounded-full bg-blue-500" title="Form 8621" />
            </div>
          </div>
          <div className="rounded-lg border border-border p-4">
            <p className="font-mono text-sm font-medium text-[var(--color-sidebar)]">Apr 30</p>
            <p className="mt-1 text-xs text-muted">2 filings</p>
            <div className="mt-2 flex gap-1">
              <span className="h-2 w-2 rounded-full bg-teal-500" title="T1135" />
              <span className="h-2 w-2 rounded-full bg-teal-500" title="T1" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
