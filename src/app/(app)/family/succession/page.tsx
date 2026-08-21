"use client";

import { useState } from "react";
import {
  MOCK_ESTATE_PLAN,
  MOCK_GIFT_RECORDS,
  type NextGenBeneficiary,
} from "@/mock/mockGovernance";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { useToast } from "@/components/Toast";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export default function SuccessionEstatePage() {
  const { show: showToast } = useToast();
  const [addBeneficiaryOpen, setAddBeneficiaryOpen] = useState(false);
  const [recordGiftOpen, setRecordGiftOpen] = useState(false);
  const [beneficiaries] = useState<NextGenBeneficiary[]>(() => [...MOCK_ESTATE_PLAN.nextGenBeneficiaries]);
  const ep = MOCK_ESTATE_PLAN;

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Succession & Estate Planning</h1>
        <p className="mt-1 text-sm text-muted">Estate freeze tracking, beneficiary allocations, and next-gen planning</p>
      </div>

      <div className="mt-6 rounded-card border border-border bg-blue-50/50 p-6 shadow-card">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div>
            <h3 className="text-xs font-semibold uppercase text-muted">Estate Freeze Tracker</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><span className="text-muted">Freeze Date:</span> <span className="font-medium">June 1, 2019</span></li>
              <li><span className="text-muted">FMV at Freeze:</span> <span className="font-mono">{formatCAD(ep.fmvAtFreeze)}</span></li>
              <li><span className="text-muted">Current Family NW:</span> <span className="font-mono">{formatCAD(ep.currentFMV)}</span></li>
              <li><span className="text-muted">Accrued Gain (Future Gen):</span> <span className="font-mono">{formatCAD(ep.accruedGainSinceFreeze)}</span></li>
              <li><span className="text-muted">Est. Tax if Realized:</span> <span className="font-mono text-[var(--color-sidebar)]">{formatCAD(ep.estGainTax)}</span></li>
            </ul>
          </div>
          <div className="flex flex-col justify-center">
            <h3 className="text-xs font-semibold uppercase text-muted">Timeline</h3>
            <div className="mt-3 flex items-center gap-2 text-sm">
              <span className="rounded bg-primary/20 px-2 py-1 font-medium text-primary">2019: Freeze</span>
              <span className="h-px flex-1 bg-border" />
              <span className="rounded bg-primary/20 px-2 py-1 font-medium text-primary">Today: {formatCAD(ep.currentFMV)}</span>
              <span className="h-px flex-1 bg-border" />
              <span className="text-muted">→ Future</span>
            </div>
            <p className="mt-2 text-xs text-muted">Growth accrues to next generation.</p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase text-muted">Key Dates</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>Prescribed Rate at Freeze: {ep.prescribedRateAtFreeze}%</li>
              <li>Next Estate Valuation: {ep.nextEstateValuation}</li>
              <li>Last Actuary Review: {ep.lastActuaryReview}</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Next Generation Beneficiaries</h2>
          <button type="button" onClick={() => setAddBeneficiaryOpen(true)} className="rounded border border-primary bg-primary/10 px-3 py-1 text-sm font-medium text-primary">+ Add Beneficiary</button>
        </div>
        <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Relationship</th>
                <th className="px-4 py-3 font-medium">Entities</th>
                <th className="px-4 py-3 text-right font-medium">Allocated Value</th>
                <th className="px-4 py-3 text-right font-medium">% of Estate</th>
                <th className="px-4 py-3 font-medium">Last Distribution</th>
                <th className="px-4 py-3 font-medium">Portal Access</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {beneficiaries.map((b) => (
                <tr key={b.name} className="bg-surface">
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{b.name}</td>
                  <td className="px-4 py-3 text-muted">{b.relationship}</td>
                  <td className="px-4 py-3 text-muted">{b.entities.join(", ")}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatCAD(b.allocatedValue)}</td>
                  <td className="px-4 py-3 text-right text-muted">{b.percentOfEstate != null ? `${b.percentOfEstate}%` : "—"}</td>
                  <td className="px-4 py-3 text-muted">{b.lastDistribution ?? "—"}</td>
                  <td className="px-4 py-3">{b.portalAccess ? <span className="text-[var(--color-success)]">Yes</span> : <span className="text-muted">No</span>}</td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" className="text-primary hover:underline">Edit Allocation</button>
                    <button type="button" className="ml-2 text-primary hover:underline">Grant Portal Access</button>
                    <button type="button" className="ml-2 text-muted hover:underline">View Statement</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Annual Gift Tracking — 2026</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-background p-4">
            <p className="text-xs font-medium text-muted">Annual Exclusion Used</p>
            <p className="font-mono text-lg font-semibold text-amber-600">$30,000 of $30,000 CAD (100%)</p>
          </div>
          <div className="rounded-lg border border-border bg-background p-4">
            <p className="text-xs font-medium text-muted">Lifetime Exemption</p>
            <p className="font-mono text-lg font-semibold text-[var(--color-sidebar)]">$0 used of unlimited (Canada)</p>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex justify-between">
            <h3 className="text-sm font-semibold text-muted">Gift history</h3>
            <button type="button" onClick={() => setRecordGiftOpen(true)} className="text-sm text-primary hover:underline">+ Record Gift</button>
          </div>
          <table className="mt-2 min-w-full text-sm">
            <thead><tr className="border-b border-border text-xs text-muted"><th className="pb-2 font-medium">Date</th><th className="pb-2 font-medium">Recipient</th><th className="pb-2 font-medium text-right">Amount</th><th className="pb-2 font-medium">Type</th><th className="pb-2 font-medium">Relationship</th><th className="pb-2 font-medium">Notes</th></tr></thead>
            <tbody className="divide-y divide-border">
              {MOCK_GIFT_RECORDS.map((g) => (
                <tr key={g.id}>
                  <td className="py-2 text-muted">{g.date}</td>
                  <td className="py-2 font-medium text-[var(--color-sidebar)]">{g.recipient}</td>
                  <td className="py-2 text-right font-mono">{formatCAD(g.amount)}</td>
                  <td className="py-2 text-muted">{g.type}</td>
                  <td className="py-2 text-muted">{g.relationship}</td>
                  <td className="py-2 text-muted">{g.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <SlideOverPanel open={addBeneficiaryOpen} onClose={() => setAddBeneficiaryOpen(false)} title="Add Beneficiary" width="narrow">
        <div className="space-y-4">
          <div><label className="block text-xs font-medium text-muted">Name</label><input type="text" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" placeholder="Full name" /></div>
          <div><label className="block text-xs font-medium text-muted">Relationship</label><select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm"><option>Daughter</option><option>Son</option><option>Spouse</option><option>Other</option></select></div>
          <div><label className="block text-xs font-medium text-muted">Entities</label><input type="text" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" placeholder="e.g. Hartwell 2024 Trust" /></div>
          <div><label className="block text-xs font-medium text-muted">Allocated Value</label><input type="number" className="mt-1 w-full rounded-input border border-border px-3 py-2 font-mono text-sm" placeholder="0" /></div>
          <div className="flex gap-2 border-t border-border pt-4">
            <button type="button" onClick={() => setAddBeneficiaryOpen(false)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
            <button type="button" onClick={() => { setAddBeneficiaryOpen(false); showToast("success", "Beneficiary added."); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Save</button>
          </div>
        </div>
      </SlideOverPanel>

      <SlideOverPanel open={recordGiftOpen} onClose={() => setRecordGiftOpen(false)} title="Record Gift" width="narrow">
        <div className="space-y-4">
          <div><label className="block text-xs font-medium text-muted">Date</label><input type="date" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs font-medium text-muted">Recipient</label><input type="text" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs font-medium text-muted">Amount</label><input type="number" className="mt-1 w-full rounded-input border border-border px-3 py-2 font-mono text-sm" /></div>
          <div><label className="block text-xs font-medium text-muted">Type</label><select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm"><option>Annual Exclusion</option><option>Lifetime</option><option>Other</option></select></div>
          <div><label className="block text-xs font-medium text-muted">Relationship</label><input type="text" className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs font-medium text-muted">Notes</label><textarea className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm" rows={2} /></div>
          <div className="flex gap-2 border-t border-border pt-4">
            <button type="button" onClick={() => setRecordGiftOpen(false)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
            <button type="button" onClick={() => { setRecordGiftOpen(false); showToast("success", "Gift recorded."); }} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Save</button>
          </div>
        </div>
      </SlideOverPanel>
    </div>
  );
}
