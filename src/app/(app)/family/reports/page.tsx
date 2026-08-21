"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MOCK_COUNCIL_REPORTS,
  GENERATED_REPORTS_STORE,
  REPORT_SECTION_OPTIONS,
  FAMILY_MEMBERS_FOR_DISTRIBUTION,
  type CouncilReport,
} from "@/mock/mockGovernance";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

function getStatusClass(s: string): string {
  switch (s) {
    case "Draft": return "bg-gray-100 text-gray-700";
    case "Review": return "bg-amber-100 text-amber-800";
    case "Final": return "bg-blue-100 text-blue-800";
    case "Distributed": return "bg-green-100 text-green-800";
    default: return "bg-gray-100 text-gray-700";
  }
}

export default function CouncilReportsPage() {
  const router = useRouter();
  const { show: showToast } = useToast();
  const [reports, setReports] = useState<CouncilReport[]>(() => deepClone(MOCK_COUNCIL_REPORTS));
  const [generateOpen, setGenerateOpen] = useState(false);
  const [distributeReport, setDistributeReport] = useState<CouncilReport | null>(null);
  const [selectedRecipients, setSelectedRecipients] = useState<Set<string>>(new Set());
  const [generatePeriod, setGeneratePeriod] = useState("Q1 2026");
  const [generateSections, setGenerateSections] = useState<Set<string>>(new Set(REPORT_SECTION_OPTIONS.slice(0, 6).map((s) => s)));
  const [generating, setGenerating] = useState(false);

  const toggleSection = (s: string) => {
    setGenerateSections((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });
  };

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      const newReport: CouncilReport = {
        id: `rpt_${Date.now()}`,
        title: `${generatePeriod} Family Council Report`,
        period: generatePeriod,
        generatedDate: new Date().toISOString().slice(0, 10),
        status: "Draft",
        sections: Array.from(generateSections),
        distributedTo: [],
        pdfUrl: null,
      };
      GENERATED_REPORTS_STORE.unshift(newReport);
      setReports((prev) => [newReport, ...prev]);
      setGenerating(false);
      setGenerateOpen(false);
      showToast("success", "Report generated. Opening Report Builder.");
      router.push(`/family/reports/${newReport.id}`);
    }, 1500);
  };

  const handleDistribute = () => {
    if (!distributeReport) return;
    setReports((prev) =>
      prev.map((r) =>
        r.id === distributeReport.id
          ? { ...r, status: "Distributed" as const, distributedTo: Array.from(selectedRecipients) }
          : r
      )
    );
    showToast("success", `Report distributed to ${selectedRecipients.size} recipient(s).`);
    setDistributeReport(null);
    setSelectedRecipients(new Set());
  };

  const toggleRecipient = (name: string) => {
    setSelectedRecipients((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">Family Council Reports</h1>
          <p className="mt-1 text-sm text-muted">Board-ready reporting packages for family governance meetings</p>
        </div>
        <button type="button" onClick={() => setGenerateOpen(true)} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">+ Generate New Report</button>
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--color-background)] text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Period</th>
              <th className="px-4 py-3 font-medium">Generated</th>
              <th className="px-4 py-3 font-medium">Sections</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Recipients</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {reports.map((r) => (
              <tr key={r.id} className="bg-surface">
                <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">
                  <Link href={`/family/reports/${r.id}`} className="hover:underline">{r.title}</Link>
                </td>
                <td className="px-4 py-3 text-muted">{r.period}</td>
                <td className="px-4 py-3 text-muted">{r.generatedDate}</td>
                <td className="px-4 py-3 text-muted">{r.sections.length} sections</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${getStatusClass(r.status)}`}>{r.status}</span></td>
                <td className="px-4 py-3 text-muted">{r.distributedTo.length ? r.distributedTo.join(", ") : "—"}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/family/reports/${r.id}`} className="text-primary hover:underline">View/Edit</Link>
                  {r.status !== "Distributed" && <button type="button" onClick={() => setDistributeReport(r)} className="ml-2 text-primary hover:underline">Distribute</button>}
                  <span className="mx-1 text-muted">|</span>
                  <button type="button" className="text-muted hover:underline">Regenerate</button>
                  <button type="button" className="ml-1 text-muted hover:underline">Download PDF</button>
                  <button type="button" className="ml-1 text-muted hover:underline">Archive</button>
                  <button type="button" className="ml-1 text-muted hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={generateOpen} onClose={() => setGenerateOpen(false)} title="Generate New Report" size="lg">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted">Report Period</label>
            <select value={generatePeriod} onChange={(e) => setGeneratePeriod(e.target.value)} className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm">
              <option>Q1 2026</option>
              <option>Q2 2026</option>
              <option>Q3 2026</option>
              <option>Q4 2026</option>
              <option>Annual 2026</option>
              <option>Custom</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">Sections to include</label>
            <ul className="mt-2 space-y-1">
              {REPORT_SECTION_OPTIONS.map((s) => (
                <li key={s}>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={generateSections.has(s)} onChange={() => toggleSection(s)} className="rounded border-border" />
                    <span className="text-sm">{s}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">Branding</label>
            <select className="mt-1 w-full rounded-input border border-border bg-surface px-3 py-2 text-sm">
              <option>Hartwell Family Office</option>
            </select>
          </div>
          {generating && (
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-sm text-muted">Generating report...</p>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-border"><div className="h-full w-2/3 animate-pulse rounded-full bg-primary" style={{ width: "66%" }} /></div>
            </div>
          )}
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <button type="button" onClick={() => setGenerateOpen(false)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
            <button type="button" onClick={handleGenerate} disabled={generating} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50">Generate Report</button>
          </div>
        </div>
      </Modal>

      <Modal open={!!distributeReport} onClose={() => setDistributeReport(null)} title="Distribute Report" size="lg">
        {distributeReport && (
          <div className="space-y-4">
            <p className="text-sm text-muted">Select family members to send &quot;{distributeReport.title}&quot; to:</p>
            <ul className="space-y-2">
              {FAMILY_MEMBERS_FOR_DISTRIBUTION.map((name) => (
                <li key={name}>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={selectedRecipients.has(name)} onChange={() => toggleRecipient(name)} className="rounded border-border" />
                    <span className="text-sm">{name}</span>
                  </label>
                </li>
              ))}
            </ul>
            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button type="button" onClick={() => setDistributeReport(null)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
              <button type="button" onClick={handleDistribute} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Distribute</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
