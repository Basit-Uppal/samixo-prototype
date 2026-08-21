"use client";

import { useState } from "react";
import {
  MOCK_PHILANTHROPY,
  MOCK_DAF_ACTIVITY,
  MOCK_CHARITABLE_RECEIPTS,
} from "@/mock/mockGovernance";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function getGrantStatusClass(s: string): string {
  switch (s) {
    case "Pledged": return "bg-amber-100 text-amber-800";
    case "Paid": return "bg-green-100 text-green-800";
    case "Cancelled": return "bg-gray-100 text-gray-600";
    default: return "bg-gray-100 text-gray-700";
  }
}

function getDAFTypeClass(t: string): string {
  switch (t) {
    case "Contribution": return "text-[var(--color-success)]";
    case "Recommendation": return "text-[var(--color-secondary)]";
    default: return "text-muted";
  }
}

export default function PhilanthropyPage() {
  const { show: showToast } = useToast();
  const [activeTab, setActiveTab] = useState<"grants" | "daf" | "receipts">("grants");
  const [grants, setGrants] = useState(() => deepClone(MOCK_PHILANTHROPY.grants));
  const [newGrantOpen, setNewGrantOpen] = useState(false);
  const [newRecommendationOpen, setNewRecommendationOpen] = useState(false);
  const f = MOCK_PHILANTHROPY.foundation;
  const pledgedOrPaid = grants.filter((g) => g.status === "Pledged" || g.status === "Paid").reduce((sum, g) => sum + g.amount, 0);

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Philanthropy</h1>
        <p className="mt-1 text-sm text-muted">Foundation grants, DAF, and charitable giving tracker</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Foundation Endowment</p>
          <p className="font-mono text-xl font-semibold">{formatCAD(f.endowment)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Min. Distribution Due</p>
          <p className="font-mono text-xl font-semibold">{formatCAD(f.minimumDistribution)} <span className="text-sm font-normal text-muted">(5% by Dec 31)</span></p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">YTD Distributed</p>
          <p className="font-mono text-xl font-semibold text-amber-600">{formatCAD(f.ytdDistributions)} <span className="text-sm font-normal text-muted">(nothing yet)</span></p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">DAF Balance</p>
          <p className="font-mono text-xl font-semibold">{formatCAD(MOCK_PHILANTHROPY.dadFund.balance)}</p>
        </div>
      </div>

      {f.ytdDistributions === 0 && (
        <div className="mt-6 rounded-card border border-amber-200 bg-amber-50 p-4 shadow-card">
          <p className="font-medium text-amber-900">
            ⚠ Foundation must distribute {formatCAD(f.remainingToDistribute)} by Dec 31, 2026. No grants disbursed yet.
          </p>
          <button type="button" onClick={() => setNewGrantOpen(true)} className="mt-2 text-sm font-medium text-amber-800 underline">Add Grant →</button>
        </div>
      )}

      <div className="mt-6 flex gap-2 border-b border-border">
        <button type="button" onClick={() => setActiveTab("grants")} className={`border-b-2 px-4 py-2 text-sm font-medium ${activeTab === "grants" ? "border-primary text-primary" : "border-transparent text-muted hover:text-[var(--color-sidebar)]"}`}>Grants</button>
        <button type="button" onClick={() => setActiveTab("daf")} className={`border-b-2 px-4 py-2 text-sm font-medium ${activeTab === "daf" ? "border-primary text-primary" : "border-transparent text-muted hover:text-[var(--color-sidebar)]"}`}>DAF Activity</button>
        <button type="button" onClick={() => setActiveTab("receipts")} className={`border-b-2 px-4 py-2 text-sm font-medium ${activeTab === "receipts" ? "border-primary text-primary" : "border-transparent text-muted hover:text-[var(--color-sidebar)]"}`}>Charitable Receipts</button>
      </div>

      {activeTab === "grants" && (
        <div className="mt-6">
          <div className="flex justify-between">
            <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Grants</h2>
            <button type="button" onClick={() => setNewGrantOpen(true)} className="rounded border border-primary bg-primary/10 px-3 py-1 text-sm font-medium text-primary">+ New Grant</button>
          </div>
          <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--color-background)] text-xs text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Recipient</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Pledge Date</th>
                  <th className="px-4 py-3 font-medium">Payment Date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {grants.map((g) => (
                  <tr key={g.id} className="bg-surface">
                    <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{g.recipient}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCAD(g.amount)}</td>
                    <td className="px-4 py-3 text-muted">{g.pledgeDate ?? "—"}</td>
                    <td className="px-4 py-3 text-muted">{g.paymentDate ?? "—"}</td>
                    <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${getGrantStatusClass(g.status)}`}>{g.status}</span></td>
                    <td className="px-4 py-3 text-right">
                      {g.status === "Pledged" && <button type="button" onClick={() => setGrants((prev) => prev.map((x) => x.id === g.id ? { ...x, status: "Paid" as const, paymentDate: new Date().toISOString().slice(0, 10) } : x))} className="text-primary hover:underline">Mark as Paid</button>}
                      <button type="button" className="ml-2 text-muted hover:underline">Edit</button>
                      <button type="button" className="ml-2 text-muted hover:underline">Cancel</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 rounded-lg border border-border bg-background p-4">
            <p className="text-sm font-medium text-muted">Pledged/Paid: {formatCAD(pledgedOrPaid)} of {formatCAD(f.minimumDistribution)} required</p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-border">
              <div className="h-full rounded-full bg-[var(--color-secondary)]" style={{ width: `${Math.min(100, (pledgedOrPaid / f.minimumDistribution) * 100)}%` }} />
            </div>
          </div>
        </div>
      )}

      {activeTab === "daf" && (
        <div className="mt-6">
          <div className="flex justify-between">
            <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">DAF Activity</h2>
            <button type="button" onClick={() => setNewRecommendationOpen(true)} className="rounded border border-primary bg-primary/10 px-3 py-1 text-sm font-medium text-primary">+ New Recommendation</button>
          </div>
          <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--color-background)] text-xs text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Description</th>
                  <th className="px-4 py-3 text-right font-medium">Balance After</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {MOCK_DAF_ACTIVITY.map((r) => (
                  <tr key={r.id} className="bg-surface">
                    <td className="px-4 py-3 text-muted">{r.date}</td>
                    <td className={`px-4 py-3 font-medium ${getDAFTypeClass(r.type)}`}>{r.type}</td>
                    <td className="px-4 py-3 text-right font-mono">{r.amount >= 0 ? formatCAD(r.amount) : `(${formatCAD(-r.amount)})`}</td>
                    <td className="px-4 py-3 text-muted">{r.description}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCAD(r.balanceAfter)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "receipts" && (
        <div className="mt-6">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Charitable Receipts</h2>
          <p className="mt-1 text-sm text-muted">+ Upload Receipt opens document upload pre-configured for receipt type.</p>
          <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--color-background)] text-xs text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Charity name</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Receipt #</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {MOCK_CHARITABLE_RECEIPTS.map((r) => (
                  <tr key={r.id} className="bg-surface">
                    <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{r.charityName}</td>
                    <td className="px-4 py-3 text-muted">{r.date}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCAD(r.amount)}</td>
                    <td className="px-4 py-3 font-mono text-muted">{r.receiptNumber}</td>
                    <td className="px-4 py-3 text-right"><button type="button" className="text-primary hover:underline">View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" className="mt-4 rounded border border-border px-3 py-1 text-sm text-muted hover:bg-[var(--color-background)]">+ Upload Receipt</button>
        </div>
      )}

      <SlideOverPanel open={newGrantOpen} onClose={() => setNewGrantOpen(false)} title="New Grant" width="narrow">
        <div className="space-y-4">
          <div><label className="block text-xs font-medium text-muted">Recipient</label><input type="text" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" placeholder="Search or enter" /></div>
          <div><label className="block text-xs font-medium text-muted">Amount + Currency</label><div className="flex gap-2 mt-1"><input type="number" className="flex-1 rounded-input border border-border px-3 py-2 font-mono text-sm" /><select className="rounded-input border border-border bg-surface px-3 py-2 text-sm"><option>CAD</option><option>USD</option></select></div></div>
          <div><label className="block text-xs font-medium text-muted">From</label><select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm"><option>Hartwell Foundation</option><option>DAF</option></select></div>
          <div><label className="block text-xs font-medium text-muted">Pledge Date</label><input type="date" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs font-medium text-muted">Intended Payment Date</label><input type="date" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs font-medium text-muted">Purpose / Notes</label><textarea className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" rows={3} /></div>
          <div className="flex gap-2 border-t border-border pt-4">
            <button type="button" onClick={() => setNewGrantOpen(false)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
            <button type="button" onClick={() => { setNewGrantOpen(false); showToast("success", "Grant saved."); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Save Grant</button>
          </div>
        </div>
      </SlideOverPanel>

      <SlideOverPanel open={newRecommendationOpen} onClose={() => setNewRecommendationOpen(false)} title="New DAF Recommendation" width="narrow">
        <div className="space-y-4">
          <div><label className="block text-xs font-medium text-muted">Charity</label><input type="text" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs font-medium text-muted">Amount</label><input type="number" className="mt-1 w-full rounded-input border border-border px-3 py-2 font-mono text-sm" /></div>
          <div><label className="block text-xs font-medium text-muted">Notes</label><textarea className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" rows={2} /></div>
          <div className="flex gap-2 border-t border-border pt-4">
            <button type="button" onClick={() => setNewRecommendationOpen(false)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
            <button type="button" onClick={() => { setNewRecommendationOpen(false); showToast("success", "Recommendation submitted."); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Submit</button>
          </div>
        </div>
      </SlideOverPanel>
    </div>
  );
}
