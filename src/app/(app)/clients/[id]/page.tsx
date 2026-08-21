"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { StatusBadge } from "@/components/StatusBadge";
import { Modal } from "@/components/Modal";
import { DocumentUploadModal } from "@/components/DocumentUploadModal";

const TABS = ["Overview", "Documents", "Ledger", "Agent Tasks", "Reports", "Notes"] as const;
type TabId = (typeof TABS)[number];

const MOCK_CLIENT: {
  name: string;
  entity: string;
  industry: string;
  assigned: string;
  status: string;
  yearEnd: string;
  taxIdMasked: string;
  engagementStart: string;
} = {
  name: "Brightside Logistics LLC",
  entity: "LLC",
  industry: "Transportation",
  assigned: "James Miller",
  status: "Active",
  yearEnd: "12/31",
  taxIdMasked: "***-**-1234",
  engagementStart: "Jan 15, 2024",
};

const MOCK_DOCUMENTS = [
  { id: "doc1", name: "Bank_Statement_Oct_2024.pdf", type: "Bank Statement", uploaded: "Oct 28, 2024", status: "Approved", confidence: 98 },
  { id: "doc2", name: "Invoice_1042_Acme.pdf", type: "Invoice", uploaded: "Oct 25, 2024", status: "Pending Review", confidence: 87 },
  { id: "doc3", name: "Q3_Trial_Balance.xlsx", type: "Trial Balance", uploaded: "Oct 20, 2024", status: "Approved", confidence: 100 },
  { id: "doc4", name: "Receipts_Sept.pdf", type: "Receipts", uploaded: "Oct 10, 2024", status: "Extraction Failed", confidence: 45 },
  { id: "doc5", name: "Contract_Service_Agreement.pdf", type: "Contract", uploaded: "Oct 5, 2024", status: "Approved", confidence: 92 },
];

const MOCK_TRANSACTIONS = Array.from({ length: 20 }, (_, i) => ({
  id: `t${i + 1}`,
  date: `10/${Math.max(1, 28 - i)}/2024`,
  description: ["Office supplies", "Bank fee", "Client payment", "Software subscription", "Payroll"][i % 5] + ` #${i + 1}`,
  amount: (i % 3 === 0 ? -1 : 1) * (500 + i * 123),
  category: ["Expense", "Fee", "Revenue", "Subscription", "Payroll"][i % 5],
  account: `1${i % 5}00-${1000 + i}`,
  confidence: i === 3 ? 65 : 85 + (i % 10),
  status: i % 4 === 0 ? "Flagged" : "Approved",
  flagged: i % 4 === 0,
}));

const MOCK_AGENT_TASKS = [
  { id: "a1", name: "Bank Reconciliation Agent", status: "Completed", started: "Oct 28, 9:00 AM", completed: "Oct 28, 9:12 AM", progress: 100 },
  { id: "a2", name: "Document Extraction Agent", status: "Needs Review", started: "Oct 28, 10:30 AM", completed: null, progress: 100, hitl: true },
  { id: "a3", name: "Journal Entry Agent", status: "Running", started: "Oct 28, 11:00 AM", completed: null, progress: 67 },
];

const MOCK_REPORTS = [
  { id: "r1", title: "Month-End Close Report", period: "October 2024", actions: ["Generate", "Download"] },
  { id: "r2", title: "Trial Balance", period: "Q3 2024", actions: ["Download"] },
  { id: "r3", title: "Tax Workpaper Draft", period: "FY2024", actions: ["Generate"] },
  { id: "r4", title: "Advisory Summary", period: "", actions: ["Generate"] },
];

const MOCK_NOTES = [
  { id: "n1", name: "James Miller", timestamp: "Oct 28, 2024 2:30 PM", text: "Reviewed October bank rec. One exception on wire transfer — following up with client.", avatar: "J" },
  { id: "n2", name: "Amelia Chen", timestamp: "Oct 25, 2024 10:00 AM", text: "Sent engagement letter for 2024 tax year. Awaiting signature.", avatar: "A" },
  { id: "n3", name: "James Miller", timestamp: "Oct 20, 2024 4:15 PM", text: "Q3 books closed. No material adjustments.", avatar: "J" },
];

export default function ClientDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [activeTab, setActiveTab] = useState<TabId>("Overview");
  const [docPreviewOpen, setDocPreviewOpen] = useState(false);
  const [docPreviewName, setDocPreviewName] = useState("");
  const [txnPage, setTxnPage] = useState(0);
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [selectedTxns, setSelectedTxns] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState(MOCK_NOTES);
  const [newNote, setNewNote] = useState("");
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const client = id ? MOCK_CLIENT : null;
  const TXN_PAGE_SIZE = 10;
  const filteredTxns = flaggedOnly ? MOCK_TRANSACTIONS.filter((t) => t.flagged) : MOCK_TRANSACTIONS;
  const txnRows = filteredTxns.slice(txnPage * TXN_PAGE_SIZE, (txnPage + 1) * TXN_PAGE_SIZE);
  const txnTotalPages = Math.ceil(filteredTxns.length / TXN_PAGE_SIZE);

  const toggleTxn = (tid: string) => {
    setSelectedTxns((prev) => {
      const next = new Set(prev);
      if (next.has(tid)) next.delete(tid);
      else next.add(tid);
      return next;
    });
  };

  const openDocPreview = (name: string) => {
    setDocPreviewName(name);
    setDocPreviewOpen(true);
  };

  const addNote = () => {
    if (!newNote.trim()) return;
    setNotes((prev) => [
      { id: `n${Date.now()}`, name: "James Miller", timestamp: "Just now", text: newNote.trim(), avatar: "J" },
      ...prev,
    ]);
    setNewNote("");
  };

  if (!client) {
    return (
      <div className="mx-auto max-w-[1400px] px-8 py-8">
        <p className="text-muted">Client not found.</p>
        <Link href="/clients" className="mt-2 inline-block text-sm text-primary hover:underline">
          Back to Clients
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="mb-6">
        <Link href="/clients" className="text-sm text-muted hover:text-[var(--color-sidebar)]">
          ← Back to Clients
        </Link>
      </div>

      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
            {client.name}
          </h1>
          <span className="rounded-badge bg-[var(--color-background)] px-2 py-0.5 text-xs font-medium text-muted border border-border">
            {client.entity}
          </span>
          <StatusBadge status={client.status as "Active"} />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-input border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
          >
            Edit
          </button>
          <button
            type="button"
            className="rounded-input border border-border bg-surface px-4 py-2 text-sm font-medium text-muted hover:bg-[var(--color-background)]"
          >
            Archive
          </button>
        </div>
      </div>

      {/* TABS */}
      <div className="mt-6 border-b border-border">
        <nav className="flex gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted hover:text-[var(--color-sidebar)]"
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* TAB CONTENT */}
      <div className="mt-6">
        {/* TAB 1 — Overview */}
        {activeTab === "Overview" && (
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <div className="rounded-card border border-border bg-surface p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">
                Client info
              </h2>
              <dl className="space-y-3 text-sm">
                <div><dt className="text-muted">Entity</dt><dd className="font-medium">{client.entity}</dd></div>
                <div><dt className="text-muted">Industry</dt><dd className="font-medium">{client.industry}</dd></div>
                <div><dt className="text-muted">Tax year end</dt><dd className="font-medium">{client.yearEnd}</dd></div>
                <div><dt className="text-muted">Assigned accountant</dt><dd className="font-medium">{client.assigned}</dd></div>
                <div><dt className="text-muted">Tax ID</dt><dd className="font-mono text-muted">{client.taxIdMasked}</dd></div>
                <div><dt className="text-muted">Engagement start</dt><dd className="font-medium">{client.engagementStart}</dd></div>
              </dl>
            </div>
            <div className="rounded-card border border-border bg-surface p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-2">
                WyzerLens Summary
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                Brightside Logistics has had moderate activity this month with 12 new documents uploaded and 3 bank feeds reconciled. Open items include one unreconciled wire transfer ($4,200) and the Q4 estimated tax payment due Nov 15. The document extraction agent flagged Invoice_1042 for manual review (87% confidence). Upcoming deadlines: month-end close Oct 31, sales tax filing Nov 20. No critical issues; books are on track for year-end.
              </p>
            </div>
          </div>
        )}

        {/* TAB 2 — Documents */}
        {activeTab === "Documents" && (
          <>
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
            <div className="mt-6 rounded-card border border-border bg-surface shadow-card overflow-hidden">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[var(--color-background)] text-xs text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Uploaded</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Confidence</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {MOCK_DOCUMENTS.map((doc, idx) => (
                    <tr key={doc.id} className={idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"}>
                      <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{doc.name}</td>
                      <td className="px-4 py-3 text-muted">{doc.type}</td>
                      <td className="px-4 py-3 text-muted">{doc.uploaded}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={doc.status as "Active"} />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{doc.confidence}%</td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex gap-1">
                          <Link href={`/documents/${doc.id}`} className="rounded-input border border-border bg-background px-2 py-1 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)] inline-block">View</Link>
                          <button type="button" className="rounded-input border border-border bg-background px-2 py-1 text-xs text-muted hover:bg-[var(--color-background)]">Re-extract</button>
                          <button type="button" className="rounded-input border border-border bg-background px-2 py-1 text-xs text-muted hover:bg-[var(--color-background)]">Approve</button>
                          <button type="button" className="rounded-input border border-[var(--color-danger)]/50 px-2 py-1 text-xs text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10">Delete</button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* TAB 3 — Ledger */}
        {activeTab === "Ledger" && (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <input type="text" placeholder="Date range" className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-40" />
              <select className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-36">
                <option>Category</option>
              </select>
              <select className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-36">
                <option>Account</option>
              </select>
              <select className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-32">
                <option>Status</option>
              </select>
              <label className="flex items-center gap-2 text-sm text-muted">
                <input type="checkbox" checked={flaggedOnly} onChange={(e) => setFlaggedOnly(e.target.checked)} className="rounded border-border" />
                Show flagged only
              </label>
            </div>
            <div className="mb-2 flex items-center gap-2 text-sm">
              <button type="button" className="text-primary hover:underline">Select all</button>
              <span className="text-muted">|</span>
              <button type="button" className="text-muted hover:underline">Approve selected</button>
              <button type="button" className="text-muted hover:underline">Re-categorize</button>
            </div>
            <div className="rounded-card border border-border bg-surface shadow-card overflow-hidden">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[var(--color-background)] text-xs text-muted">
                  <tr>
                    <th className="w-10 px-2 py-3"><input type="checkbox" className="rounded border-border" /></th>
                    <th className="px-3 py-3 font-medium">Date</th>
                    <th className="px-3 py-3 font-medium">Description</th>
                    <th className="px-3 py-3 font-medium text-right">Amount</th>
                    <th className="px-3 py-3 font-medium">Category</th>
                    <th className="px-3 py-3 font-medium">Account (CoA)</th>
                    <th className="px-3 py-3 font-medium text-right">Confidence %</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 font-medium">Flag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {txnRows.map((t, idx) => (
                    <tr
                      key={t.id}
                      className={`${t.flagged ? "border-l-4 border-l-[var(--color-warning)] bg-[var(--color-warning)]/5" : ""} ${idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"}`}
                    >
                      <td className="w-10 px-2 py-2">
                        <input type="checkbox" checked={selectedTxns.has(t.id)} onChange={() => toggleTxn(t.id)} className="rounded border-border" />
                      </td>
                      <td className="px-3 py-2 text-muted">{t.date}</td>
                      <td className="px-3 py-2">{t.description}</td>
                      <td className="px-3 py-2 text-right font-mono text-[var(--color-sidebar)]">{t.amount >= 0 ? "" : "-"}${Math.abs(t.amount).toLocaleString()}</td>
                      <td className="px-3 py-2 text-muted">{t.category}</td>
                      <td className="px-3 py-2 font-mono text-xs text-muted">{t.account}</td>
                      <td className={`px-3 py-2 text-right font-mono text-xs ${t.confidence < 70 ? "text-[var(--color-danger)]" : "text-muted"}`}>{t.confidence}%</td>
                      <td className="px-3 py-2"><StatusBadge status={t.status as "Active"} /></td>
                      <td className="px-3 py-2">{t.flagged ? "⚠" : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {txnTotalPages > 1 && (
                <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted">
                  <span>Page {txnPage + 1} of {txnTotalPages}</span>
                  <div className="flex gap-2">
                    <button type="button" disabled={txnPage === 0} onClick={() => setTxnPage((p) => p - 1)} className="rounded-input border border-border px-2 py-1 disabled:opacity-50">Previous</button>
                    <button type="button" disabled={txnPage >= txnTotalPages - 1} onClick={() => setTxnPage((p) => p + 1)} className="rounded-input border border-border px-2 py-1 disabled:opacity-50">Next</button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* TAB 4 — Agent Tasks */}
        {activeTab === "Agent Tasks" && (
          <div className="space-y-4">
            {MOCK_AGENT_TASKS.map((task) => (
              <div
                key={task.id}
                className={`rounded-card border bg-surface p-4 shadow-card ${task.hitl ? "border-[var(--color-warning)] bg-[var(--color-warning)]/5" : "border-border"}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-[var(--color-sidebar)]">{task.name}</p>
                    <p className="text-xs text-muted mt-0.5">{task.started}{task.completed ? ` → ${task.completed}` : ""}</p>
                  </div>
                  <StatusBadge status={task.status as "Active"} />
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--color-border)]">
                  <div className="h-full rounded-full bg-[var(--color-secondary)] transition-all" style={{ width: `${task.progress}%` }} />
                </div>
                <div className="mt-3 flex gap-2">
                  <button type="button" className="rounded-input border border-border bg-background px-3 py-1.5 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">View Details</button>
                  {task.hitl && (
                    <button type="button" className="rounded-input bg-[var(--color-warning)] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90">Review HITL</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 5 — Reports */}
        {activeTab === "Reports" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {MOCK_REPORTS.map((r) => (
              <div key={r.id} className="rounded-card border border-border bg-surface p-5 shadow-card">
                <h3 className="font-medium text-[var(--color-sidebar)]">{r.title}</h3>
                {r.period && <p className="text-sm text-muted mt-0.5">{r.period}</p>}
                <div className="mt-3 flex gap-2">
                  {r.actions.map((action) => (
                    <button key={action} type="button" className="rounded-input border border-border bg-background px-3 py-1.5 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">
                      {action}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 6 — Notes */}
        {activeTab === "Notes" && (
          <>
            <div className="space-y-4">
              {notes.map((note) => (
                <div key={note.id} className="flex gap-4 rounded-card border border-border bg-surface p-4 shadow-card">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                    {note.avatar}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-[var(--color-sidebar)]">{note.name}</span>
                      <span className="text-xs text-muted">{note.timestamp}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted">{note.text}</p>
                    <div className="mt-2 flex gap-2 text-xs">
                      <button type="button" className="text-primary hover:underline">Edit</button>
                      <button type="button" className="text-[var(--color-danger)] hover:underline">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-card border border-border bg-surface p-4 shadow-card">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add a note..."
                rows={3}
                className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
              <button
                type="button"
                onClick={addNote}
                className="mt-3 rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90"
              >
                Add Note
              </button>
            </div>
          </>
        )}
      </div>

      {/* Document preview modal */}
      <Modal open={docPreviewOpen} onClose={() => setDocPreviewOpen(false)} title={docPreviewName || "Document preview"}>
        <div className="min-h-[400px] rounded border border-border bg-[var(--color-background)] flex items-center justify-center text-muted">
          <div className="text-center p-8">
            <p className="text-lg font-medium text-[var(--color-sidebar)]">PDF viewer placeholder</p>
            <p className="mt-2 text-sm">{docPreviewName}</p>
            <p className="mt-1 text-xs">Document preview would open here in production.</p>
          </div>
        </div>
      </Modal>

      <DocumentUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        context="client"
        prefilledClient={{ id: "c1", name: "Brightside Logistics LLC", entityType: "LLC" }}
      />
    </div>
  );
}
