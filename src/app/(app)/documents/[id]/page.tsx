"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRole } from "@/context/RoleContext";
import { useToast } from "@/components/Toast";
import {
  getDocumentById,
  getTransactionsForDocument,
  getHeaderFieldsForDocument,
  CATEGORIES,
  COA_ACCOUNTS,
  type DocumentMeta,
  type TransactionRow,
  type HeaderField,
  type RowStatus,
} from "@/lib/mockDocumentDetail";

const PANEL_MIN = 30;
const PANEL_MAX = 70;
const DEFAULT_LEFT = 45;

type RowFilter = "all" | "flagged" | "approved" | "pending";
type SubTab = "header" | "transactions";

function formatNum(n: number | null): string {
  if (n === null || n === undefined) return "";
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function confidenceColor(conf: number): string {
  if (conf >= 80) return "text-[var(--color-success)]";
  if (conf >= 60) return "text-[var(--color-warning)]";
  return "text-[var(--color-danger)]";
}

function confidenceBadgeClass(conf: number): string {
  if (conf >= 80) return "bg-emerald-100 text-emerald-800";
  if (conf >= 60) return "bg-amber-100 text-amber-800";
  return "bg-red-100 text-red-800";
}

function statusBadgeClass(s: RowStatus): string {
  switch (s) {
    case "Approved": return "text-emerald-700";
    case "Needs Review": return "text-amber-700";
    case "Pending": return "text-gray-600";
    case "Rejected": return "text-red-700";
    case "Edited": return "text-blue-700";
    default: return "text-gray-600";
  }
}

export default function DocumentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { role } = useRole();
  const { show: showToast } = useToast();
  const id = typeof params?.id === "string" ? params.id : "";
  const doc = id ? getDocumentById(id) : undefined;

  const [leftWidth, setLeftWidth] = useState(DEFAULT_LEFT);
  const [activeRowId, setActiveRowId] = useState<string | null>(null);
  const [subTab, setSubTab] = useState<SubTab>("transactions");
  const [rowFilter, setRowFilter] = useState<RowFilter>("all");
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [headerFields, setHeaderFields] = useState<HeaderField[]>([]);
  const [editingCell, setEditingCell] = useState<{ rowId: string; col: string } | null>(null);
  const [editValue, setEditValue] = useState("");
  const [docStatus, setDocStatus] = useState<string>(doc?.status ?? "Needs Review");
  const [pushedToLedger, setPushedToLedger] = useState(doc?.pushedToLedger ?? false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [pushModalOpen, setPushModalOpen] = useState(false);
  const [markReviewedAfterPush, setMarkReviewedAfterPush] = useState(false);
  const [rejectPopover, setRejectPopover] = useState<{ rowId: string; reason: string; notes: string } | null>(null);
  const [aiAssistOpen, setAiAssistOpen] = useState(false);
  const [confidenceThreshold, setConfidenceThreshold] = useState(80);
  const [saving, setSaving] = useState(false);
  const [pushing, setPushing] = useState(false);
  const [bulkApproving, setBulkApproving] = useState(false);
  const [applySuggestionsLoading, setApplySuggestionsLoading] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: string; dir: "asc" | "desc" } | null>(null);
  const pdfPanelRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; startLeft: number } | null>(null);

  const isReadOnly = role === "PLATFORM_ADMIN";

  useEffect(() => {
    if (role === "CLIENT_VIEWER") {
      router.replace("/portal");
      return;
    }
  }, [role, router]);

  useEffect(() => {
    if (!id || !doc) return;
    setTransactions(getTransactionsForDocument(id));
    setHeaderFields(getHeaderFieldsForDocument(id));
    setDocStatus(doc.status);
    setPushedToLedger(doc.pushedToLedger);
  }, [id, doc]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const filteredRows = useCallback(() => {
    let list = [...transactions];
    if (rowFilter === "flagged") list = list.filter((r) => r.status === "Needs Review");
    else if (rowFilter === "approved") list = list.filter((r) => r.status === "Approved");
    else if (rowFilter === "pending") list = list.filter((r) => r.status === "Pending");
    if (sortConfig) {
      list.sort((a, b) => {
        let va: number | string = "";
        let vb: number | string = "";
        if (sortConfig.key === "date") {
          va = a.date;
          vb = b.date;
        } else if (sortConfig.key === "confidence") {
          va = a.confidence;
          vb = b.confidence;
        } else if (sortConfig.key === "status") {
          va = a.status;
          vb = b.status;
        }
        const cmp = va < vb ? -1 : va > vb ? 1 : 0;
        return sortConfig.dir === "asc" ? cmp : -cmp;
      });
    }
    return list;
  }, [transactions, rowFilter, sortConfig]);

  const displayedRows = filteredRows();
  const approvedCount = transactions.filter((r) => r.status === "Approved").length;
  const flaggedCount = transactions.filter((r) => r.status === "Needs Review").length;
  const rejectedCount = transactions.filter((r) => r.status === "Rejected").length;
  const pendingCount = transactions.filter((r) => r.status === "Pending").length;
  const totalRows = transactions.length || doc?.totalRows || 0;
  const approvedDisplay = transactions.length ? approvedCount : (doc?.approvedRows ?? 0);
  const flaggedDisplay = transactions.length ? flaggedCount : (doc?.flaggedRows ?? 0);
  const rejectedDisplay = transactions.length ? rejectedCount : (doc?.rejectedRows ?? 0);
  const pendingDisplay = transactions.length ? pendingCount : (doc?.pendingRows ?? 0);
  const [unsavedRows, setUnsavedRows] = useState(0);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);

  const onCellEdit = useCallback((rowId: string, col: string, value: string) => {
    setTransactions((prev) =>
      prev.map((r) => {
        if (r.id !== rowId) return r;
        const next = { ...r, status: "Edited" as RowStatus, edited: true };
        if (col === "date") next.date = value;
        if (col === "description") next.description = value;
        if (col === "debit") next.debit = value === "" ? null : parseFloat(value) || null;
        if (col === "credit") next.credit = value === "" ? null : parseFloat(value) || null;
        if (col === "balance") next.balance = value;
        if (col === "category") next.category = value;
        if (col === "coaAccount") next.coaAccount = value;
        return next;
      })
    );
    setUnsavedRows((n) => n + 1);
    setEditingCell(null);
    setEditValue("");
  }, []);

  const approveRow = useCallback(
    (rowId: string) => {
      if (isReadOnly) return;
      setTransactions((prev) => prev.map((r) => (r.id === rowId ? { ...r, status: "Approved" as RowStatus } : r)));
      showToast("success", "Row approved");
    },
    [isReadOnly, showToast]
  );

  const rejectRow = useCallback(
    (rowId: string, reason: string, notes: string) => {
      if (isReadOnly) return;
      setTransactions((prev) => prev.map((r) => (r.id === rowId ? { ...r, status: "Rejected" as RowStatus } : r)));
      setRejectPopover(null);
      showToast("info", "Row rejected");
    },
    [isReadOnly, showToast]
  );

  const bulkApproveHighConfidence = useCallback(() => {
    if (isReadOnly) return;
    setBulkApproving(true);
    setTimeout(() => {
      setTransactions((prev) =>
        prev.map((r) => {
          if ((r.status === "Pending" || r.status === "Needs Review") && r.confidence >= confidenceThreshold)
            return { ...r, status: "Approved" as RowStatus };
          return r;
        })
      );
      setBulkApproving(false);
      const newlyApproved = transactions.filter(
        (r) => (r.status === "Pending" || r.status === "Needs Review") && r.confidence >= confidenceThreshold
      ).length;
      showToast("success", `${newlyApproved} rows approved automatically`);
    }, 800);
  }, [isReadOnly, confidenceThreshold, transactions]);

  const handleSaveProgress = useCallback(() => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setUnsavedRows(0);
      showToast("success", "Saved ✓");
    }, 600);
  }, [showToast]);

  const handleExportCsv = useCallback(() => {
    const count = transactions.filter((r) => r.status === "Approved").length;
    showToast("success", `Exported ${count} rows to CSV`);
  }, [transactions, showToast]);

  const handlePushToLedger = useCallback(() => {
    setPushing(true);
    const count = transactions.length ? approvedCount : (doc?.approvedRows ?? 0);
    setTimeout(() => {
      setPushing(false);
      setPushModalOpen(false);
      setPushedToLedger(true);
      setDocStatus("Approved");
      showToast("success", `${count} transactions pushed to ${doc?.clientName ?? "ledger"} successfully`);
    }, 1500);
  }, [approvedCount, transactions.length, doc?.approvedRows, doc?.clientName, showToast]);

  const applyAiSuggestions = useCallback(() => {
    setApplySuggestionsLoading(true);
    setTimeout(() => {
      setTransactions((prev) =>
        prev.map((r) => {
          if (r.id === "row_8") return { ...r, category: "Other", coaAccount: "1000", status: "Edited" as RowStatus, edited: true };
          if (r.id === "row_12") return { ...r, category: "Professional Fees", coaAccount: "7000", status: "Edited" as RowStatus, edited: true };
          return r;
        })
      );
      setApplySuggestionsLoading(false);
      showToast("success", "Suggestions applied. Please review and approve.");
    }, 1000);
  }, [showToast]);

  const scrollPdfToRow = useCallback((rowId: string) => {
    const el = pdfPanelRef.current?.querySelector(`[data-row-id="${rowId}"]`);
    if (el) (el as HTMLElement).scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const onSpreadsheetRowClick = useCallback(
    (rowId: string) => {
      setActiveRowId(rowId);
      setTimeout(() => scrollPdfToRow(rowId), 50);
    },
    [scrollPdfToRow]
  );

  const onDividerMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragStartRef.current = { x: e.clientX, startLeft: leftWidth };
  }, [leftWidth]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragStartRef.current) return;
      const delta = e.clientX - dragStartRef.current.x;
      const containerWidth = typeof window !== "undefined" ? window.innerWidth : 1000;
      const deltaPct = (delta / containerWidth) * 100;
      let next = dragStartRef.current.startLeft + deltaPct;
      next = Math.max(PANEL_MIN, Math.min(PANEL_MAX, next));
      setLeftWidth(next);
    };
    const onUp = () => {
      dragStartRef.current = null;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  if (!doc) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-muted">Document not found.</p>
        <button type="button" onClick={() => router.push("/documents")} className="ml-4 text-primary underline">
          Back to Documents
        </button>
      </div>
    );
  }

  const rightWidth = 100 - leftWidth;

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F4F1]">
      {/* TOP BAR — dark navy */}
      <header
        className="flex h-14 shrink-0 items-center justify-between gap-4 px-4 text-white"
        style={{ backgroundColor: "#0F172A" }}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="rounded px-2 py-1 text-sm text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            ← Back
          </button>
          <span className="text-sm text-slate-400">
            Clients / {doc.clientName} / Documents / {doc.name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-medium text-white">{doc.name}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              docStatus === "Approved" ? "bg-teal-600" : "bg-amber-600"
            }`}
          >
            {docStatus === "Approved" ? "Approved" : "Needs Review"}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">
            {totalRows} rows · {flaggedDisplay} flagged · Overall confidence: {doc.overallConfidence}%
          </span>
          {!isReadOnly && (
            <>
              <button
                type="button"
                className="rounded border border-slate-500 px-2 py-1 text-xs text-white hover:bg-slate-700"
              >
                Re-extract
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMoreMenuOpen((o) => !o)}
                  className="rounded px-2 py-1 text-slate-400 hover:bg-slate-700 hover:text-white"
                >
                  ···
                </button>
                {moreMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" aria-hidden onClick={() => setMoreMenuOpen(false)} />
                    <ul
                      className="absolute right-0 top-full z-20 mt-1 w-48 rounded bg-white py-1 text-sm text-gray-800 shadow-lg"
                      style={{ minWidth: "180px" }}
                    >
                      <li><button type="button" className="w-full px-3 py-2 text-left hover:bg-gray-100">Download Original</button></li>
                      <li><button type="button" className="w-full px-3 py-2 text-left hover:bg-gray-100">Replace Document</button></li>
                      <li><button type="button" className="w-full px-3 py-2 text-left hover:bg-gray-100">View Audit Trail</button></li>
                      <li><button type="button" className="w-full px-3 py-2 text-left hover:bg-gray-100">Archive Document</button></li>
                    </ul>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </header>

      {/* MAIN: Left panel (PDF) | Divider | Right panel (spreadsheet) */}
      <div className="flex flex-1 min-h-0">
        {/* LEFT PANEL — PDF */}
        <div
          ref={pdfPanelRef}
          className="flex flex-col overflow-hidden border-r border-[var(--color-border)] bg-[#FAFAF8]"
          style={{ width: `${leftWidth}%` }}
        >
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-[var(--color-border)] bg-white px-3">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <button type="button" className="rounded px-2 py-1 hover:bg-gray-100">&lt;</button>
              <span>Page 1 of 3</span>
              <button type="button" className="rounded px-2 py-1 hover:bg-gray-100">&gt;</button>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className="rounded border px-2 py-1 text-xs hover:bg-gray-100">−</button>
              <span className="text-xs font-mono">100%</span>
              <button type="button" className="rounded border px-2 py-1 text-xs hover:bg-gray-100">+</button>
              <button type="button" className="ml-2 rounded border px-2 py-1 text-xs hover:bg-gray-100">Fit Width</button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-6">
            {/* Mock bank statement */}
            <div
              className="mx-auto max-w-lg rounded border border-gray-300 bg-[#FAFAF8] p-6 shadow-lg"
              style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.08), 0 0 1px rgba(0,0,0,0.1)" }}
            >
              <div className="font-semibold text-gray-800" style={{ fontFamily: "var(--font-display)" }}>
                FIRST NATIONAL BANK
              </div>
              <div className="mt-1 text-sm text-gray-600">Account Statement — October 2024</div>
              <div className="mt-1 text-sm text-gray-500">Account: ****4821 · Period: Oct 1 – Oct 31, 2024</div>
              <div className="mt-1 text-sm font-mono text-gray-700">Opening Balance: $24,350.00</div>
              <table className="mt-4 w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gray-400 font-medium text-gray-700">
                    <th className="py-2 text-left font-sans">Date</th>
                    <th className="py-2 text-left font-sans">Description</th>
                    <th className="py-2 text-right font-mono">Amount</th>
                    <th className="py-2 text-right font-mono">Bal</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-gray-800">
                  {[
                    { id: "row_1", date: "Oct 01", desc: "Opening Balance", amt: "", bal: "24,350.00" },
                    { id: "row_2", date: "Oct 01", desc: "ACH CREDIT INVOICEPAY", amt: "+5,000.00", bal: "29,350.00" },
                    { id: "row_3", date: "Oct 03", desc: "SHELL OIL #4821 HOUSTON", amt: "-284.50", bal: "29,065.50" },
                    { id: "row_4", date: "Oct 05", desc: "OFFICE DEPOT #221", amt: "-127.80", bal: "28,937.70" },
                    { id: "row_5", date: "Oct 07", desc: "ACH PAYROLL DIRECT DEP", amt: "-8,200.00", bal: "20,737.70" },
                    { id: "row_6", date: "Oct 08", desc: "AMAZON WEB SERVICES", amt: "-340.00", bal: "20,397.70" },
                    { id: "row_7", date: "Oct 10", desc: "CHEVRON #0042 DALLAS", amt: "-198.30", bal: "20,199.40" },
                    { id: "row_8", date: "Oct 11", desc: "MISC DEBIT 00291-X", amt: "-450.00", bal: "19,749.40" },
                    { id: "row_9", date: "Oct 12", desc: "ACH CREDIT CLIENTPAY02", amt: "+7,200.00", bal: "26,949.40" },
                    { id: "row_10", date: "Oct 14", desc: "ENTERPRISE RENT A CAR", amt: "-312.00", bal: "26,637.40" },
                    { id: "row_11", date: "Oct 15", desc: "AT&T BUSINESS SVC", amt: "-189.00", bal: "26,448.40" },
                    { id: "row_12", date: "Oct 17", desc: "VENDOR PMT REF#99A", amt: "-1,200.00", bal: "25,248.40" },
                    { id: "row_13", date: "Oct 18", desc: "USPS POSTAGE", amt: "-43.20", bal: "25,205.20" },
                    { id: "row_14", date: "Oct 21", desc: "ACH CREDIT INVOICEPAY", amt: "+4,250.00", bal: "29,455.20" },
                    { id: "row_15", date: "Oct 22", desc: "BP GAS STATION", amt: "-221.40", bal: "29,233.80" },
                    { id: "row_16", date: "Oct 23", desc: "STAPLES #0892", amt: "-88.60", bal: "29,145.20" },
                    { id: "row_17", date: "Oct 24", desc: "INT TRANSFER 2019-X", amt: "-3,000.00", bal: "26,145.20" },
                    { id: "row_18", date: "Oct 25", desc: "GOOGLE WORKSPACE", amt: "-72.00", bal: "26,073.20" },
                    { id: "row_19", date: "Oct 28", desc: "ACH CREDIT CLIENTPAY03", amt: "+2,000.00", bal: "28,073.20" },
                    { id: "row_20", date: "Oct 31", desc: "Closing Balance", amt: "", bal: "31,204.50" },
                  ].map((r) => (
                    <tr
                      key={r.id}
                      data-row-id={r.id}
                      className={`border-b border-gray-200 ${activeRowId === r.id ? "wyzer-pdf-row-highlight bg-[rgba(29,78,216,0.12)] outline outline-2 outline-[var(--color-primary)] outline-offset-0" : ""}`}
                    >
                      <td className="py-1.5 pr-2">{r.date}</td>
                      <td className="py-1.5 pr-2">{r.desc}</td>
                      <td className="py-1.5 text-right">{r.amt}</td>
                      <td className="py-1.5 text-right">{r.bal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="sticky bottom-0 border-t border-[var(--color-border)] bg-[#FAFAF8] px-4 py-2 text-xs italic text-[var(--color-muted)]">
            Showing extracted regions. Click any row in the data panel to highlight its source.
          </div>
        </div>

        {/* Draggable divider */}
        <div
          role="separator"
          onMouseDown={onDividerMouseDown}
          className="flex w-2 shrink-0 cursor-col-resize items-center justify-center bg-[var(--color-border)] hover:bg-[var(--color-primary)]/20"
          title="Drag to resize"
        >
          <span className="text-gray-400 text-xs">⋮⋮</span>
        </div>

        {/* RIGHT PANEL — Spreadsheet */}
        <div className="flex flex-col overflow-hidden bg-white" style={{ width: `${rightWidth}%` }}>
          {/* AI Assist collapsible */}
          <div className="border-b border-[var(--color-border)] bg-slate-50/80">
            <button
              type="button"
              onClick={() => setAiAssistOpen((o) => !o)}
              className="flex w-full items-center justify-between px-4 py-2 text-left text-sm font-medium text-gray-700 hover:bg-slate-100"
            >
              <span>✨ WyzerLens Extraction Assistant</span>
              <span className="text-gray-500">{aiAssistOpen ? "−" : "+"}</span>
            </button>
            {aiAssistOpen && (
              <div className="border-t border-[var(--color-border)] px-4 py-3" style={{ minHeight: "140px" }}>
                <p className="text-sm text-gray-600">
                  3 rows need your attention. Row 8 appears to be an interbank transfer — I suggest categorizing it as
                  &apos;Internal Transfer&apos;. Row 12 matches a vendor in your records: Acme Supplies. Row 17 may be a
                  duplicate of Oct 10 entry.
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    disabled={isReadOnly || applySuggestionsLoading}
                    onClick={applyAiSuggestions}
                    className="rounded border border-teal-600 px-3 py-1.5 text-sm text-teal-700 hover:bg-teal-50"
                  >
                    {applySuggestionsLoading ? "Applying…" : "Apply Suggestions"}
                  </button>
                  <button
                    type="button"
                    className="rounded border border-gray-400 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Review Each One
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Panel header: tabs + filters */}
          <div className="sticky top-0 z-10 flex h-12 shrink-0 items-center justify-between gap-4 border-b border-[var(--color-border)] bg-white px-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSubTab("header")}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  subTab === "header" ? "bg-gray-200 text-gray-800" : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                Header Fields
              </button>
              <button
                type="button"
                onClick={() => setSubTab("transactions")}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  subTab === "transactions" ? "bg-gray-200 text-gray-800" : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                Transactions ▸ {transactions.length} rows
              </button>
            </div>
            {subTab === "transactions" && (
              <>
                <div className="flex items-center gap-1">
                  {(["all", "flagged", "approved", "pending"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setRowFilter(f)}
                      className={`rounded px-2 py-1 text-xs ${
                        rowFilter === f ? "bg-primary/10 text-primary font-medium" : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {f === "all" ? `All ${transactions.length}` : f === "flagged" ? `⚠ Flagged ${flaggedCount}` : f === "approved" ? "✓ Approved" : "○ Pending"}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  {!isReadOnly && (
                    <button
                      type="button"
                      disabled={bulkApproving}
                      onClick={bulkApproveHighConfidence}
                      className="rounded border border-teal-600 px-2 py-1 text-xs text-teal-700 hover:bg-teal-50"
                    >
                      {bulkApproving ? "Approving…" : "Bulk Approve All High-Confidence ✓"}
                    </button>
                  )}
                  <label className="flex items-center gap-1 text-xs text-gray-600">
                    Flag below
                    <select
                      value={confidenceThreshold}
                      onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                      className="rounded border border-gray-300 py-0.5 pl-1 pr-6 text-xs"
                    >
                      <option value={70}>70%</option>
                      <option value={80}>80%</option>
                      <option value={90}>90%</option>
                    </select>
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onMouseEnter={() => setShowKeyboardHelp(true)}
                      onMouseLeave={() => setShowKeyboardHelp(false)}
                      className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                      aria-label="Keyboard shortcuts"
                    >
                      [?]
                    </button>
                    {showKeyboardHelp && (
                      <div className="absolute right-0 top-full z-20 mt-1 w-56 rounded border border-gray-200 bg-white p-2 text-xs text-gray-700 shadow-lg">
                        <p className="font-medium text-gray-900 mb-1">Keyboard shortcuts</p>
                        <p>↵ Enter — Confirm cell edit</p>
                        <p>Tab — Next editable cell</p>
                        <p>Shift+Tab — Previous cell</p>
                        <p>Escape — Cancel edit</p>
                        <p>A — Approve selected row</p>
                        <p>R — Reject selected row</p>
                        <p>↑ / ↓ — Navigate rows</p>
                        <p>Ctrl+S — Save progress</p>
                        <p>Ctrl+Shift+A — Bulk approve</p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Content: Header Fields or Transactions */}
          <div className="flex-1 overflow-auto">
            {subTab === "header" && headerFields.length === 0 && (
              <div className="flex flex-1 items-center justify-center p-8 text-sm text-[var(--color-muted)]">
                No header extraction data for this document in prototype.
              </div>
            )}
            {subTab === "header" && headerFields.length > 0 && (
              <div className="p-4">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] text-left text-xs text-[var(--color-muted)]">
                      <th className="pb-2 pr-4 font-medium">Field</th>
                      <th className="pb-2 pr-4 font-medium">Value</th>
                      <th className="pb-2 pr-4 font-medium w-14">Conf</th>
                      <th className="pb-2 font-medium w-20">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {headerFields.map((h, i) => (
                      <tr key={i} className="group border-b border-gray-100 hover:bg-blue-50/50">
                        <td className="py-2 pr-4 text-[var(--color-muted)]">{h.field}</td>
                        <td className="py-2 pr-4 font-mono">{h.value}</td>
                        <td className={`py-2 pr-4 font-mono text-xs ${confidenceColor(h.confidence)}`}>{h.confidence}%</td>
                        <td className="py-2">
                          {h.status === "Approved" && <span className="text-emerald-600">✓</span>}
                          {h.status === "Needs Review" && <span className="text-amber-600">⚠</span>}
                          {h.status === "Pending" && <span className="text-gray-400">○</span>}
                          {h.status === "Rejected" && <span className="text-red-600">✗</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {subTab === "transactions" && transactions.length === 0 && (
              <div className="flex flex-1 items-center justify-center p-8 text-sm text-[var(--color-muted)]">
                No transaction extraction data for this document in prototype.
              </div>
            )}
            {subTab === "transactions" && transactions.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm" style={{ minWidth: "900px" }}>
                  <thead className="sticky top-0 z-10 bg-white">
                    <tr className="border-b border-[var(--color-border)] text-left text-xs text-[var(--color-muted)]">
                      <th className="w-10 border-b border-[var(--color-border)] py-2 pr-1 font-medium">#</th>
                      <th className="w-20 border-b border-[var(--color-border)] py-2 pr-2 font-medium">
                        <button type="button" onClick={() => setSortConfig((c) => (c?.key === "date" ? { key: "date", dir: c.dir === "asc" ? "desc" : "asc" } : { key: "date", dir: "asc" }))}>
                          Date {sortConfig?.key === "date" && (sortConfig.dir === "asc" ? "↑" : "↓")}
                        </button>
                      </th>
                      <th className="min-w-[180px] border-b border-[var(--color-border)] py-2 pr-2 font-medium">Description</th>
                      <th className="w-24 border-b border-[var(--color-border)] py-2 text-right font-medium">Debit</th>
                      <th className="w-24 border-b border-[var(--color-border)] py-2 text-right font-medium">Credit</th>
                      <th className="w-28 border-b border-[var(--color-border)] py-2 text-right font-medium">Balance</th>
                      <th className="w-36 border-b border-[var(--color-border)] py-2 pr-2 font-medium">Category</th>
                      <th className="w-32 border-b border-[var(--color-border)] py-2 pr-2 font-medium">CoA Account</th>
                      <th className="w-16 border-b border-[var(--color-border)] py-2 pr-2 font-medium">
                        <button type="button" onClick={() => setSortConfig((c) => (c?.key === "confidence" ? { key: "confidence", dir: c.dir === "asc" ? "desc" : "asc" } : { key: "confidence", dir: "asc" }))}>
                          Conf {sortConfig?.key === "confidence" && (sortConfig.dir === "asc" ? "↑" : "↓")}
                        </button>
                      </th>
                      <th className="w-24 border-b border-[var(--color-border)] py-2 font-medium">
                        <button type="button" onClick={() => setSortConfig((c) => (c?.key === "status" ? { key: "status", dir: c.dir === "asc" ? "desc" : "asc" } : { key: "status", dir: "asc" }))}>
                          Status {sortConfig?.key === "status" && (sortConfig.dir === "asc" ? "↑" : "↓")}
                        </button>
                      </th>
                      <th className="w-28 border-b border-[var(--color-border)] py-2 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedRows.map((r) => {
                      const isFlagged = r.status === "Needs Review";
                      const isPending = r.status === "Pending";
                      const isRejected = r.status === "Rejected";
                      const isEdited = r.status === "Edited";
                      const rowHighlight = activeRowId === r.id ? "bg-blue-50/70" : "";
                      const borderClass = isFlagged
                        ? "border-l-4 border-l-amber-500 bg-[#FEF9EE]"
                        : isRejected
                        ? "border-l-4 border-l-red-500 bg-[#FEF2F2]"
                        : isEdited
                        ? "border-l-4 border-l-blue-500"
                        : isPending
                        ? "border-l-4 border-l-gray-300"
                        : "";
                      return (
                        <tr
                          key={r.id}
                          className={`group border-b border-gray-100 ${borderClass} ${rowHighlight} hover:bg-gray-50/80`}
                          onClick={() => onSpreadsheetRowClick(r.id)}
                        >
                          <td className="py-1.5 pr-1 text-xs text-gray-500">{r.rowNum}</td>
                          <td
                            className="py-1.5 pr-2 font-mono text-xs"
                            onClick={(e) => {
                              if (isReadOnly) return;
                              e.stopPropagation();
                              setEditingCell({ rowId: r.id, col: "date" });
                              setEditValue(r.date);
                            }}
                          >
                            {editingCell?.rowId === r.id && editingCell?.col === "date" ? (
                              <input
                                autoFocus
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") onCellEdit(r.id, "date", editValue);
                                  if (e.key === "Escape") setEditingCell(null);
                                }}
                                onBlur={() => onCellEdit(r.id, "date", editValue)}
                                className="w-full rounded border border-primary bg-white px-1 font-mono text-xs"
                                onClick={(ev) => ev.stopPropagation()}
                              />
                            ) : (
                              <span className={r.edited ? "underline decoration-blue-400" : ""}>{r.date}</span>
                            )}
                          </td>
                          <td className={`py-1.5 pr-2 font-mono text-xs ${isFlagged ? "underline decoration-amber-400 decoration-wavy" : ""}`}>
                            {r.description}
                          </td>
                          <td className="py-1.5 text-right font-mono text-xs text-red-700">
                            {r.debit != null ? formatNum(r.debit) : ""}
                          </td>
                          <td className="py-1.5 text-right font-mono text-xs text-emerald-700">
                            {r.credit != null ? formatNum(r.credit) : ""}
                          </td>
                          <td className="py-1.5 text-right font-mono text-xs">{r.balance}</td>
                          <td className="py-1.5 pr-2 text-xs">
                            {r.category}
                          </td>
                          <td className="py-1.5 pr-2 text-xs">{r.coaAccount}</td>
                          <td className="py-1.5 pr-2">
                            <span className={`inline-block rounded px-1.5 py-0.5 text-xs font-medium ${confidenceBadgeClass(r.confidence)}`}>
                              {r.confidence}%
                            </span>
                          </td>
                          <td className="py-1.5 pr-2">
                            {r.status === "Needs Review" && <span className={`wyzer-flag-pulse text-amber-600`}>⚠</span>}
                            <span className={`text-xs font-medium ${statusBadgeClass(r.status)}`}>
                              {r.status === "Approved" && "✓ Approved"}
                              {r.status === "Needs Review" && " Needs Review"}
                              {r.status === "Pending" && "○ Pending"}
                              {r.status === "Rejected" && "✗ Rejected"}
                              {r.status === "Edited" && "✎ Edited"}
                            </span>
                          </td>
                          <td className="py-1.5">
                            {!isReadOnly && (
                              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100">
                                <button type="button" onClick={(e) => { e.stopPropagation(); approveRow(r.id); }} className="rounded p-1 text-emerald-600 hover:bg-emerald-50" title="Approve">✓</button>
                                <button type="button" onClick={(e) => { e.stopPropagation(); setRejectPopover(rejectPopover?.rowId === r.id ? null : { rowId: r.id, reason: "", notes: "" }); }} className="rounded p-1 text-red-600 hover:bg-red-50" title="Reject">✗</button>
                                <button type="button" className="rounded p-1 text-gray-500 hover:bg-gray-100" title="Edit">✎</button>
                                <button type="button" className="rounded p-1 text-gray-400 hover:bg-gray-100">⋮</button>
                              </div>
                            )}
                            {rejectPopover?.rowId === r.id && (
                              <div className="absolute z-30 mt-1 w-64 rounded border border-gray-200 bg-white p-3 shadow-lg" onClick={(e) => e.stopPropagation()}>
                                <p className="mb-2 text-xs font-medium text-gray-700">Reason for rejection:</p>
                                <div className="flex flex-wrap gap-1 mb-2">
                                  {["Extraction Error", "Wrong Category", "Duplicate", "Other"].map((opt) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => setRejectPopover((p) => p ? { ...p, reason: opt } : null)}
                                      className={`rounded px-2 py-1 text-xs ${rejectPopover.reason === opt ? "bg-red-100 text-red-800" : "bg-gray-100 text-gray-700"}`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                                <textarea
                                  placeholder="Notes (optional)"
                                  value={rejectPopover.notes}
                                  onChange={(e) => setRejectPopover((p) => (p ? { ...p, notes: e.target.value } : null))}
                                  className="mb-2 w-full rounded border border-gray-300 px-2 py-1 text-xs"
                                  rows={2}
                                />
                                <button
                                  type="button"
                                  onClick={() => rejectPopover && rejectRow(rejectPopover.rowId, rejectPopover.reason, rejectPopover.notes)}
                                  className="rounded bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700"
                                >
                                  Confirm Reject
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {!isReadOnly && (
                  <div className="border-t border-[var(--color-border)] p-2">
                    <button type="button" className="rounded border border-dashed border-gray-400 px-3 py-2 text-xs text-gray-600 hover:bg-gray-50">
                      + Add Row
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM ACTION BAR */}
      <footer className="sticky bottom-0 z-20 flex h-16 shrink-0 items-center justify-between border-t border-[var(--color-border)] bg-white px-6">
        <div className="flex flex-col gap-1 min-w-0 flex-1">
          <p className="text-sm text-gray-600">
            {totalRows} rows total · ✓ {approvedDisplay} approved · ⚠ {flaggedDisplay} flagged · ✗ {rejectedDisplay} rejected · ○ {pendingDisplay} pending
          </p>
          <div className="flex h-2 w-full max-w-md overflow-hidden rounded-full bg-gray-200">
            <div className="bg-emerald-500" style={{ width: `${totalRows ? (approvedDisplay / totalRows) * 100 : 0}%` }} />
            <div className="bg-amber-500" style={{ width: `${totalRows ? (flaggedDisplay / totalRows) * 100 : 0}%` }} />
            <div className="bg-red-500" style={{ width: `${totalRows ? (rejectedDisplay / totalRows) * 100 : 0}%` }} />
            <div className="bg-gray-400" style={{ width: `${totalRows ? (pendingDisplay / totalRows) * 100 : 0}%` }} />
          </div>
          {unsavedRows > 0 && (
            <p className="text-xs text-blue-600">● {unsavedRows} unsaved changes</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!isReadOnly && (
            <button
              type="button"
              onClick={handleSaveProgress}
              disabled={saving}
              className="rounded border border-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary)] hover:bg-blue-50"
            >
              {saving ? "Saving…" : "Save Progress"}
            </button>
          )}
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded border border-gray-400 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Export to CSV
          </button>
          {!isReadOnly && (
            <button
              type="button"
              onClick={() => pushedToLedger ? undefined : setPushModalOpen(true)}
              disabled={pushedToLedger}
              className={`rounded px-4 py-2 text-sm font-medium text-white ${
                pushedToLedger ? "bg-emerald-600 cursor-default" : "bg-[var(--color-primary)] hover:bg-blue-700"
              }`}
            >
              {pushedToLedger ? "✓ Pushed to Ledger" : "Push to Ledger"}
            </button>
          )}
        </div>
      </footer>

      {/* Push to Ledger modal */}
      {pushModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => !pushing && setPushModalOpen(false)}>
          <div
            className="w-full max-w-md rounded-lg border border-[var(--color-border)] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-gray-900">Push Approved Data to Ledger</h3>
            <div className="mt-4 rounded border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
              <p>Client: {doc.clientName}</p>
              <p>Document: {doc.name}</p>
              <p>Rows to push: {approvedDisplay} approved rows</p>
              <p>Rows excluded: {rejectedDisplay} rejected, {flaggedDisplay} flagged (unresolved), {pendingDisplay} pending</p>
              <p>Destination: Ledger & Transactions</p>
            </div>
            {(flaggedDisplay > 0 || pendingDisplay > 0) && (
              <div className="mt-3 rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
                ⚠ {flaggedDisplay + pendingDisplay} rows are unresolved (flagged or pending). These will NOT be pushed. You can resolve them later and push again.
              </div>
            )}
            <label className="mt-4 flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={markReviewedAfterPush}
                onChange={(e) => setMarkReviewedAfterPush(e.target.checked)}
              />
              Mark this document as Reviewed & Approved after pushing
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPushModalOpen(false)}
                disabled={pushing}
                className="rounded border border-gray-400 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePushToLedger}
                disabled={pushing}
                className="rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-70"
              >
                {pushing ? "Pushing…" : `Push ${approvedDisplay} Rows to Ledger →`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
