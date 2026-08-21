"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useRole } from "@/context/RoleContext";
import { StatusBadge } from "@/components/StatusBadge";
import { DocumentUploadModal } from "@/components/DocumentUploadModal";
import { getEngagementTypeStyle, MOCK_ENGAGEMENTS, type Engagement } from "@/lib/mockEngagements";

const TABS = ["Overview", "Tasks", "Documents", "Agent Tasks", "Billing", "Notes"] as const;
type TabId = (typeof TABS)[number];

const MOCK_TASKS = [
  { id: "t1", name: "Collect all source documents from client", assignedTo: "Priya", dueDate: "Oct 15", priority: "High", status: "Done", completed: true },
  { id: "t2", name: "Reconcile bank statements Q1–Q3", assignedTo: "Priya", dueDate: "Nov 1", priority: "High", status: "Done", completed: true },
  { id: "t3", name: "Map transactions to Chart of Accounts", assignedTo: "Derek", dueDate: "Nov 15", priority: "High", status: "Done", completed: true },
  { id: "t4", name: "Reconcile Q4 bank statements", assignedTo: "Priya", dueDate: "Dec 15", priority: "High", status: "In Progress", completed: false },
  { id: "t5", name: "Prepare and review tax workpapers", assignedTo: "Priya", dueDate: "Feb 1", priority: "High", status: "Pending", completed: false },
];

const MOCK_DOCS = [
  { id: "doc1", name: "Bank_Statement_Oct_2024.pdf", type: "Bank Statement", uploadedBy: "Priya Menon", date: "Oct 12", status: "Approved", confidence: 98 },
  { id: "doc2", name: "Invoice_1042_Acme.pdf", type: "Invoice", uploadedBy: "Client", date: "Oct 20", status: "Approved", confidence: 92 },
  { id: "doc5", name: "Contract_Service_Agreement.pdf", type: "Contract", uploadedBy: "Priya Menon", date: "Oct 5", status: "Approved", confidence: 100 },
  { id: "doc6", name: "Q4_Statements.pdf", type: "Bank Statement", uploadedBy: "Client", date: "Nov 18", status: "Pending Review", confidence: 87 },
  { id: "doc8", name: "Bank_Reconciliation_Sept.pdf", type: "Bank Statement", uploadedBy: "Derek Lau", date: "Nov 10", status: "Approved", confidence: 95 },
];

const MOCK_AGENT_RUNS = [
  { id: "ar1", name: "Document Extraction Agent", status: "Completed", steps: "5/5", date: "Oct 12", hasReport: true },
  { id: "ar2", name: "CoA Mapping Agent", status: "Completed", steps: "3/3", date: "Nov 2", hasReport: true },
  { id: "ar3", name: "Reconciliation Agent", status: "Needs Review", steps: "4/5", date: "Nov 20", hitl: true },
];

const MOCK_INVOICES = [
  { id: "inv1", number: "INV-2024-041", dateIssued: "Oct 1, 2024", amount: "$1,600", dueDate: "Oct 15, 2024", status: "Paid" },
  { id: "inv2", number: "INV-2024-067", dateIssued: "Jan 1, 2025", amount: "$1,600", dueDate: "Jan 15, 2025", status: "Pending" },
];

const MOCK_TIME_ENTRIES = [
  { date: "Nov 18", accountant: "Priya Menon", hours: 4, description: "Bank reconciliation review", billable: true },
  { date: "Nov 15", accountant: "Derek Lau", hours: 3.5, description: "CoA mapping", billable: true },
  { date: "Nov 10", accountant: "Priya Menon", hours: 7, description: "Tax workpaper prep", billable: true },
];

const MOCK_NOTES = [
  { id: "n1", author: "James Hartwell", date: "Oct 5", text: "Client confirmed all Q1-Q3 statements uploaded. Awaiting Q4." },
  { id: "n2", author: "Priya Menon", date: "Nov 15", text: "CoA mapping complete. 3 transactions flagged for partner review." },
  { id: "n3", author: "Priya Menon", date: "Nov 20", text: "Reconciliation agent flagged $4,200 discrepancy in fuel expenses — needs client clarification." },
];

const UPCOMING_DEADLINES = [
  { date: "Nov 30", description: "Q4 Bank Statements Due", status: "Pending" },
  { date: "Dec 15", description: "Q4 Reconciliation Complete", status: "Pending" },
  { date: "Feb 1", description: "Tax Workpapers Final", status: "Pending" },
];

function formatDate(d: string): string {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function EngagementDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const { role } = useRole();
  const [engagement, setEngagement] = useState<Engagement | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("Overview");
  const [newNote, setNewNote] = useState("");
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const showBilling = role === "FIRM_OWNER" || role === "FAMILY_OFFICE_OWNER" || role === "PLATFORM_ADMIN";

  useEffect(() => {
    const found = MOCK_ENGAGEMENTS.find((e) => e.id === id);
    setEngagement(found ?? null);
  }, [id]);

  if (!engagement) {
    return (
      <div className="mx-auto max-w-[1400px] px-8 py-8">
        <p className="text-muted">Engagement not found.</p>
        <Link href="/engagements" className="mt-2 inline-block text-sm text-primary hover:underline">Back to Engagements</Link>
      </div>
    );
  }

  const tabsToShow = showBilling ? TABS : TABS.filter((t) => t !== "Billing");

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="mb-6">
        <Link href="/engagements" className="text-sm text-muted hover:text-[var(--color-sidebar)]">← Back to Engagements</Link>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">{engagement.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted">
            <Link href={`/clients/${engagement.clientId}`} className="text-primary hover:underline">{engagement.clientName}</Link>
            <span>Assigned: {engagement.assignedTo.name}</span>
            <span>Due: {formatDate(engagement.dueDate)}</span>
            <span>Fee: ${engagement.fee.toLocaleString()} {engagement.feeType}</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className={`rounded-badge px-2 py-0.5 text-xs font-medium ${getEngagementTypeStyle(engagement.type)}`}>{engagement.type}</span>
            <StatusBadge status={engagement.status} />
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" className="rounded-input border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">Edit</button>
          <button type="button" className="rounded-input border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">Mark as Complete</button>
          <button type="button" className="rounded-input border border-border bg-surface px-4 py-2 text-sm text-muted">More ▾</button>
        </div>
      </div>

      <div className="mt-6 border-b border-border">
        <nav className="flex gap-1 overflow-x-auto">
          {tabsToShow.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium ${activeTab === tab ? "border-primary text-primary" : "border-transparent text-muted hover:text-[var(--color-sidebar)]"}`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-6">
        {activeTab === "Overview" && (
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <div className="space-y-6">
              <div className="rounded-card border border-border bg-surface p-6 shadow-card">
                <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">Engagement Info</h2>
                <dl className="space-y-2 text-sm">
                  <div><dt className="text-muted">Client</dt><dd className="font-medium">{engagement.clientName}</dd></div>
                  <div><dt className="text-muted">Engagement Type</dt><dd className="font-medium">{engagement.type}</dd></div>
                  <div><dt className="text-muted">Tax Year</dt><dd className="font-medium">{engagement.taxYear}</dd></div>
                  <div><dt className="text-muted">Start Date</dt><dd className="font-medium">{formatDate(engagement.startDate)}</dd></div>
                  <div><dt className="text-muted">Due Date</dt><dd className="font-medium">{formatDate(engagement.dueDate)}</dd></div>
                  <div><dt className="text-muted">Assigned To</dt><dd className="font-medium">{engagement.assignedTo.name}</dd></div>
                  <div><dt className="text-muted">Status</dt><dd><StatusBadge status={engagement.status} /></dd></div>
                  <div><dt className="text-muted">Fee</dt><dd className="font-mono">${engagement.fee.toLocaleString()} {engagement.feeType}</dd></div>
                  <div><dt className="text-muted">Engagement Letter</dt><dd>{engagement.engagementLetterSigned ? <span className="text-[var(--color-success)]">Signed ✓</span> : "Pending"} <button type="button" className="ml-2 text-primary hover:underline text-xs">View Letter</button></dd></div>
                </dl>
              </div>
              <div className="rounded-card border border-border bg-surface p-6 shadow-card">
                <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">Progress</h2>
                <div className="flex flex-col items-center">
                  <div className="h-24 w-24 rounded-full border-4 border-[var(--color-border)] flex items-center justify-center bg-[var(--color-background)]">
                    <span className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">{engagement.progress}%</span>
                  </div>
                  <p className="mt-2 text-sm text-muted">{engagement.tasksCompleted} of {engagement.tasksTotal} tasks completed</p>
                </div>
                <ul className="mt-4 space-y-2">
                  {MOCK_TASKS.slice(0, 3).map((t) => (
                    <li key={t.id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={t.completed} readOnly className="rounded border-border" />
                      <span className={t.completed ? "text-muted line-through" : ""}>{t.name}</span>
                    </li>
                  ))}
                </ul>
                <Link href="#" className="mt-3 inline-block text-sm text-primary hover:underline">View All Tasks</Link>
              </div>
            </div>
            <div className="space-y-6">
              <div className="rounded-card border border-border bg-surface p-6 shadow-card">
                <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-2">✨ WyzerLens Insight</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Brightside Logistics&apos; FY2024 tax return is 60% complete. Key outstanding items include reconciliation of Q4 bank statements and review of vehicle expense deductions. At current pace, completion is on track for Feb 28 — 2 weeks ahead of the Mar 15 deadline. Estimated refund position: $4,200 based on current data.
                </p>
                <button type="button" className="mt-3 text-sm font-medium text-[var(--color-secondary)] hover:underline">Refresh Insight</button>
              </div>
              <div className="rounded-card border border-border bg-surface p-6 shadow-card">
                <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">Upcoming Deadlines</h2>
                <ul className="space-y-3">
                  {UPCOMING_DEADLINES.map((d, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm">
                      <span className="text-muted">{d.date}</span>
                      <span className="inline-block h-2 w-2 rounded-full bg-[var(--color-warning)]" />
                      <span>{d.description}</span>
                      <span className="text-muted">— {d.status}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Tasks" && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex gap-2">
                <button type="button" className="rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90">+ Add Task</button>
                <select className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-32">
                  <option>All</option>
                  <option>Pending</option>
                  <option>Completed</option>
                </select>
              </div>
            </div>
            <div className="rounded-card border border-border bg-surface overflow-hidden shadow-card">
              <table className="min-w-full text-sm">
                <thead className="bg-[var(--color-background)] text-xs text-muted">
                  <tr>
                    <th className="w-10 px-4 py-3" />
                    <th className="px-4 py-3 font-medium text-left">Task</th>
                    <th className="px-4 py-3 font-medium">Assigned To</th>
                    <th className="px-4 py-3 font-medium">Due Date</th>
                    <th className="px-4 py-3 font-medium">Priority</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {MOCK_TASKS.map((t) => (
                    <tr key={t.id} className="bg-surface">
                      <td className="w-10 px-4 py-3"><input type="checkbox" checked={t.completed} readOnly className="rounded border-border" /></td>
                      <td className="px-4 py-3 font-medium">{t.name}</td>
                      <td className="px-4 py-3 text-muted">{t.assignedTo}</td>
                      <td className="px-4 py-3 text-muted">{t.dueDate}</td>
                      <td className="px-4 py-3"><span className="rounded-badge bg-[var(--color-danger)]/10 px-2 py-0.5 text-xs text-[var(--color-danger)]">{t.priority}</span></td>
                      <td className="px-4 py-3 text-muted">{t.status}</td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" className="text-primary hover:underline text-xs mr-2">Edit</button>
                        <button type="button" className="text-[var(--color-danger)] hover:underline text-xs">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "Documents" && (
          <div className="space-y-6">
            <div
              className="rounded-card border-2 border-dashed border-border bg-[var(--color-background)] p-8 text-center text-sm text-muted cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors"
              role="button"
              tabIndex={0}
              onClick={() => setUploadModalOpen(true)}
              onKeyDown={(e) => e.key === "Enter" && setUploadModalOpen(true)}
            >
              Drop documents here or{" "}
              <button type="button" className="text-primary font-medium hover:underline" onClick={(e) => { e.stopPropagation(); setUploadModalOpen(true); }}>
                Upload
              </button>
            </div>
            <div className="rounded-card border border-border bg-surface overflow-hidden shadow-card">
              <table className="min-w-full text-sm">
                <thead className="bg-[var(--color-background)] text-xs text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium text-left">Name</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Uploaded By</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Confidence</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {MOCK_DOCS.map((d) => (
                    <tr key={d.id} className="bg-surface">
                      <td className="px-4 py-3 font-medium">{d.name}</td>
                      <td className="px-4 py-3 text-muted">{d.type}</td>
                      <td className="px-4 py-3 text-muted">{d.uploadedBy}</td>
                      <td className="px-4 py-3 text-muted">{d.date}</td>
                      <td className="px-4 py-3"><StatusBadge status={d.status as "Approved"} /></td>
                      <td className="px-4 py-3 font-mono text-xs">{d.confidence}%</td>
                      <td className="px-4 py-3 text-right"><Link href={`/documents/${d.id}`} className="text-primary hover:underline text-xs">View</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">Engagement Deliverables</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-card border border-border bg-surface p-4 shadow-card">
                  <p className="font-medium text-sm">Tax Return Draft (PDF)</p>
                  <div className="mt-2 flex gap-2"><button type="button" className="rounded-input border border-[var(--color-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--color-secondary)]">Generate with AI</button><button type="button" className="rounded-input border border-border px-3 py-1.5 text-xs text-muted">Upload Manually</button></div>
                </div>
                <div className="rounded-card border border-border bg-surface p-4 shadow-card">
                  <p className="font-medium text-sm">Signed Engagement Letter</p>
                  <span className="text-[var(--color-success)] text-sm">Signed ✓</span>
                </div>
                <div className="rounded-card border border-border bg-surface p-4 shadow-card">
                  <p className="font-medium text-sm">Tax Workpapers</p>
                  <button type="button" className="mt-2 rounded-input border border-[var(--color-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--color-secondary)]">Generate with AI</button>
                </div>
                <div className="rounded-card border border-border bg-surface p-4 shadow-card">
                  <p className="font-medium text-sm">Client Approval Sign-off</p>
                  <span className="text-[var(--color-warning)] text-sm">Pending Signature</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Agent Tasks" && (
          <div className="space-y-6">
            {MOCK_AGENT_RUNS.some((r) => r.hitl) && (
              <div className="rounded-card border border-[var(--color-warning)]/30 bg-[var(--color-warning)]/5 p-4">
                <p className="font-medium text-[var(--color-sidebar)]">⚠ Reconciliation Agent needs your input before it can proceed.</p>
                <button type="button" className="mt-2 rounded-input bg-[var(--color-warning)] px-4 py-2 text-sm font-medium text-white hover:opacity-90">Review & Approve</button>
              </div>
            )}
            <div className="space-y-3">
              {MOCK_AGENT_RUNS.map((r) => (
                <div key={r.id} className={`rounded-card border bg-surface p-4 shadow-card ${r.hitl ? "border-[var(--color-warning)]" : "border-border"}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{r.name}</span>
                    <StatusBadge status={r.status as "Active"} />
                  </div>
                  <p className="mt-1 text-sm text-muted">{r.steps} steps · {r.date}</p>
                  <button type="button" className="mt-2 rounded-input border border-border px-3 py-1.5 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">View Report</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Billing" && showBilling && (
          <div className="space-y-6">
            <div className="rounded-card border border-border bg-surface p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">Billing Summary</h2>
              <dl className="grid gap-3 sm:grid-cols-2 text-sm">
                <div><dt className="text-muted">Engagement Fee</dt><dd className="font-mono">${engagement.fee.toLocaleString()} {engagement.feeType}</dd></div>
                <div><dt className="text-muted">Invoiced to Date</dt><dd className="font-mono">${engagement.invoiced.toLocaleString()} ({engagement.fee ? Math.round((engagement.invoiced / engagement.fee) * 100) : 0}%)</dd></div>
                <div><dt className="text-muted">Outstanding</dt><dd className="font-mono">${engagement.outstanding.toLocaleString()}</dd></div>
                <div><dt className="text-muted">Paid</dt><dd className="font-mono">${engagement.paid.toLocaleString()}</dd></div>
                <div><dt className="text-muted">Payment Status</dt><dd><span className="rounded-badge bg-[var(--color-warning)]/10 px-2 py-0.5 text-xs font-medium text-[var(--color-warning)]">Partially Paid</span></dd></div>
              </dl>
            </div>
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Invoices</h3>
                <button type="button" className="rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90">+ Create Invoice</button>
              </div>
              <div className="rounded-card border border-border bg-surface overflow-hidden shadow-card">
                <table className="min-w-full text-sm">
                  <thead className="bg-[var(--color-background)] text-xs text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium text-left">Invoice #</th>
                      <th className="px-4 py-3 font-medium">Date Issued</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-4 py-3 font-medium">Due Date</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {MOCK_INVOICES.map((inv) => (
                      <tr key={inv.id} className="bg-surface">
                        <td className="px-4 py-3 font-mono text-xs">{inv.number}</td>
                        <td className="px-4 py-3 text-muted">{inv.dateIssued}</td>
                        <td className="px-4 py-3 font-mono">{inv.amount}</td>
                        <td className="px-4 py-3 text-muted">{inv.dueDate}</td>
                        <td className="px-4 py-3">{inv.status}</td>
                        <td className="px-4 py-3 text-right"><button type="button" className="text-primary hover:underline text-xs">{inv.status === "Pending" ? "Send" : "View"}</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">Time Tracking</h3>
              <div className="rounded-card border border-border bg-surface overflow-hidden shadow-card">
                <table className="min-w-full text-sm">
                  <thead className="bg-[var(--color-background)] text-xs text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium text-left">Date</th>
                      <th className="px-4 py-3 font-medium">Accountant</th>
                      <th className="px-4 py-3 font-medium">Hours</th>
                      <th className="px-4 py-3 font-medium">Description</th>
                      <th className="px-4 py-3 font-medium">Billable?</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {MOCK_TIME_ENTRIES.map((te, i) => (
                      <tr key={i} className="bg-surface">
                        <td className="px-4 py-3">{te.date}</td>
                        <td className="px-4 py-3">{te.accountant}</td>
                        <td className="px-4 py-3 font-mono">{te.hours}</td>
                        <td className="px-4 py-3 text-muted">{te.description}</td>
                        <td className="px-4 py-3">{te.billable ? "Yes" : "No"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="px-4 py-3 text-sm text-muted border-t border-border">Total: 14.5 hours logged</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Notes" && (
          <div className="space-y-6">
            <div className="space-y-4">
              {MOCK_NOTES.map((n) => (
                <div key={n.id} className="flex gap-4 rounded-card border border-border bg-surface p-4 shadow-card">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">{n.author.charAt(0)}</span>
                  <div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{n.author}</span>
                      <span className="text-muted">{n.date}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted">{n.text}</p>
                    <div className="mt-2 flex gap-2 text-xs">
                      <button type="button" className="text-primary hover:underline">Edit</button>
                      <button type="button" className="text-[var(--color-danger)] hover:underline">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="rounded-card border border-border bg-surface p-4 shadow-card">
              <textarea value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Add a note..." rows={3} className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary" />
              <button type="button" className="mt-3 rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90">Add Note</button>
            </div>
          </div>
        )}
      </div>

      {engagement && (
        <DocumentUploadModal
          isOpen={uploadModalOpen}
          onClose={() => setUploadModalOpen(false)}
          context="engagement"
          prefilledClient={{ id: engagement.clientId, name: engagement.clientName, entityType: engagement.clientEntity }}
          prefilledEngagement={{ id: engagement.id, name: engagement.name, taxYear: engagement.taxYear }}
        />
      )}
    </div>
  );
}
