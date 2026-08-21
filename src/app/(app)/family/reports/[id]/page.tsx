"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import Link from "next/link";
import { MOCK_COUNCIL_REPORTS, GENERATED_REPORTS_STORE } from "@/mock/mockGovernance";
import { deepClone } from "@/mock/mockApi";
import { useToast } from "@/components/Toast";

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function getStatusClass(s: string): string {
  switch (s) {
    case "Draft": return "bg-gray-100 text-gray-700";
    case "Review": return "bg-amber-100 text-amber-800";
    case "Final": return "bg-blue-100 text-blue-800";
    case "Distributed": return "bg-green-100 text-green-800";
    default: return "bg-gray-100 text-gray-700";
  }
}

const SECTION_STATUS: Record<string, "complete" | "needs-data" | "not-generated"> = {
  "Net Worth Summary": "complete",
  "Executive Net Worth Summary": "complete",
  "Investment Performance": "complete",
  "Investment Performance (vs. benchmark)": "complete",
  "Spending Report": "complete",
  "Lifestyle Spending Report": "complete",
  "Tax Position": "complete",
  "Tax Position Overview": "complete",
  "Entity Summary": "complete",
  "Upcoming Obligations": "needs-data",
  "Succession & Estate Update": "not-generated",
  "Philanthropy Report": "not-generated",
  "Cross-Border Compliance Status": "not-generated",
};

export default function ReportBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const { show: showToast } = useToast();
  const id = typeof params?.id === "string" ? params.id : "";
  const [report, setReport] = useState(() => {
    const found = GENERATED_REPORTS_STORE.find((r) => r.id === id) ?? MOCK_COUNCIL_REPORTS.find((r) => r.id === id);
    return found ? deepClone(found) : null;
  });
  const [activeSectionId, setActiveSectionId] = useState<string | null>(report?.sections[0] ?? null);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  const sectionRefs = useMemo(() => {
    const m: Record<string, HTMLDivElement | null> = {};
    return m;
  }, []);

  if (!report) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted">Report not found.</p>
        <Link href="/family/reports" className="ml-2 text-primary hover:underline">Back to Reports</Link>
      </div>
    );
  }

  const scrollToSection = (section: string) => {
    setActiveSectionId(section);
    const el = document.getElementById(`section-${section.replace(/\s/g, "-")}`);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const getSectionStatus = (s: string) => SECTION_STATUS[s] ?? "complete";

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-[var(--color-background)]">
      <header className="wyzer-print-hide flex h-14 shrink-0 items-center justify-between border-b border-border bg-[var(--color-sidebar)] px-4 text-white">
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => router.push("/family/reports")} className="text-white/90 hover:text-white">← Back</button>
          <span className="font-display font-semibold">{report.title}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs ${getStatusClass(report.status)}`} style={{ backgroundColor: "rgba(255,255,255,0.2)", color: "#fff" }}>{report.status}</span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="rounded border border-white/30 px-3 py-1 text-sm hover:bg-white/10">Regenerate Section</button>
          <button type="button" className="rounded border border-white/30 px-3 py-1 text-sm hover:bg-white/10">Preview</button>
          <button type="button" onClick={() => { showToast("info", "PDF download would use a real PDF generator in production. Opening print preview…"); window.print(); }} className="rounded border border-white/30 px-3 py-1 text-sm hover:bg-white/10">Download PDF</button>
          <button type="button" className="rounded bg-primary px-3 py-1 text-sm font-medium text-white">Distribute</button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="wyzer-print-hide w-[35%] max-w-sm shrink-0 border-r border-border bg-surface p-4 overflow-y-auto">
          <h3 className="text-xs font-semibold uppercase text-muted">Section Navigator</h3>
          <nav className="mt-3 space-y-1">
            {report.sections.map((s) => {
              const status = getSectionStatus(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => scrollToSection(s)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${activeSectionId === s ? "border-l-4 border-primary bg-primary/5 font-medium text-primary" : "text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"}`}
                >
                  <span>{s}</span>
                  <span className="text-xs text-muted">
                    {status === "complete" && "✓ Complete"}
                    {status === "needs-data" && "⚠ Needs Data"}
                    {status === "not-generated" && "○ Not Generated"}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto bg-[#FAFAF8] p-8">
          <div className="mx-auto max-w-3xl rounded-lg border border-border bg-white p-8 shadow-card print:shadow-none">
            <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">{report.title}</h1>
            <p className="mt-1 text-sm text-muted">Generated {report.generatedDate} · {report.period}</p>

            {report.sections.map((s) => (
              <div
                key={s}
                id={`section-${s.replace(/\s/g, "-")}`}
                className="group relative mt-8 scroll-mt-4"
              >
                <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">{s}</h2>
                {s.toLowerCase().includes("executive") || s.toLowerCase().includes("net worth") ? (
                  <div className="mt-3 text-sm text-muted">
                    <p>Family net worth increased to $47.5M this quarter, driven by strong investment performance and real estate appreciation. Liquidity remains healthy at $4.1M across entities.</p>
                    <table className="mt-4 w-full text-left text-sm">
                      <thead><tr className="border-b border-border text-muted"><th className="pb-2 font-medium"></th><th className="pb-2 font-medium">This Quarter</th><th className="pb-2 font-medium">Prior Quarter</th><th className="pb-2 font-medium">YTD</th></tr></thead>
                      <tbody className="divide-y divide-border">
                        <tr><td className="py-2 font-medium">Net Worth</td><td className="font-mono">{formatCAD(47_500_000)}</td><td className="font-mono">{formatCAD(46_800_000)}</td><td className="font-mono text-[var(--color-success)]">+{formatCAD(1_300_000)}</td></tr>
                        <tr><td className="py-2 font-medium">Investment Return</td><td className="font-mono">+1.5%</td><td className="font-mono">+2.8%</td><td className="font-mono text-[var(--color-success)]">+6.2%</td></tr>
                        <tr><td className="py-2 font-medium">Spending</td><td className="font-mono">{formatCAD(284_000)}</td><td className="font-mono">{formatCAD(262_000)}</td><td className="font-mono">{formatCAD(546_000)}</td></tr>
                      </tbody>
                    </table>
                  </div>
                ) : s.toLowerCase().includes("investment") ? (
                  <div className="mt-3">
                    <div className="flex h-32 items-center justify-center rounded-lg border-2 border-dashed border-border bg-background text-muted">Chart: Portfolio vs. Benchmark — {report.period}</div>
                    <p className="mt-2 text-xs text-muted">Performance table by entity available in full export.</p>
                  </div>
                ) : s.toLowerCase().includes("spending") ? (
                  <div className="mt-3 text-sm text-muted">
                    <p>Budget vs. actual summary: YTD spending at 125% of pro-rated budget in Travel and Household categories; all others on track.</p>
                    <p className="mt-2">Top 5 expense categories with vs-budget indicators available in full report.</p>
                  </div>
                ) : s.toLowerCase().includes("tax") ? (
                  <div className="mt-3 text-sm text-muted">
                    <p>Realized gains YTD: $242K. Estimated tax liability: $78K. Q1 estimated payments scheduled for Mar 15.</p>
                  </div>
                ) : (
                  <div className="mt-3 text-sm text-muted">
                    <p>Entity summary and key metrics for all 8 entities. See Net Worth and Entity Registry for details.</p>
                  </div>
                )}
                <button type="button" onClick={() => { setEditingSection(s); setEditContent(""); }} className="absolute right-0 top-0 rounded border border-border bg-surface px-2 py-1 text-xs opacity-0 group-hover:opacity-100">Edit Section</button>
              </div>
            ))}
          </div>
        </main>
      </div>

      {editingSection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-lg border border-border bg-surface p-4 shadow-card">
            <h3 className="font-display font-semibold text-[var(--color-sidebar)]">Edit section: {editingSection}</h3>
            <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} placeholder="Manual edits to this section..." className="mt-3 min-h-[120px] w-full rounded-input border border-border px-3 py-2 text-sm" />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingSection(null)} className="rounded border border-border px-4 py-2 text-sm text-muted">Cancel</button>
              <button type="button" onClick={() => setEditingSection(null)} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
