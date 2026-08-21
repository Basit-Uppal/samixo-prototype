"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import {
  MOCK_PAYROLL_STAFF,
  MOCK_PAYROLL_HISTORY,
  MOCK_TAX_REMITTANCES,
  type PayrollStaff,
  type PayrollRun,
  type TaxRemittance,
} from "@/mock/mockPayroll";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { Modal } from "@/components/Modal";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useToast } from "@/components/Toast";
import { deepClone } from "@/mock/mockApi";

const PROPERTY_OPTIONS = [
  { value: "", label: "All" },
  { value: "Forest Hill Residence", label: "Forest Hill" },
  { value: "Muskoka Cottage", label: "Muskoka Cottage" },
  { value: "All Properties", label: "All Properties" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "Active", label: "Active" },
  { value: "On Leave", label: "On Leave" },
  { value: "Terminated", label: "Terminated" },
];

function formatCAD(n: number): string {
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export default function HouseholdPayrollPage() {
  const { show: showToast } = useToast();
  const [staff, setStaff] = useState<PayrollStaff[]>(() => deepClone(MOCK_PAYROLL_STAFF));
  const [payrollHistory, setPayrollHistory] = useState<PayrollRun[]>(() => deepClone(MOCK_PAYROLL_HISTORY));
  const [taxRemittances] = useState<TaxRemittance[]>(() => deepClone(MOCK_TAX_REMITTANCES));
  const [activeTab, setActiveTab] = useState<"staff" | "history" | "tax">("staff");
  const [runPayrollOpen, setRunPayrollOpen] = useState(false);
  const [historyDetail, setHistoryDetail] = useState<PayrollRun | null>(null);
  const [scheduleRemittance, setScheduleRemittance] = useState<TaxRemittance | null>(null);

  const staffFilterConfig = useMemo(
    () => ({
      search: {
        type: "search" as const,
        fields: ["name", "role", "property"],
        searchType: "fuzzy" as const,
      },
      property: { field: "property", type: "exact" as const },
      status: { field: "status", type: "exact" as const },
    }),
    []
  );

  const staffTable = useTableState<PayrollStaff & Record<string, unknown>>(
    staff as (PayrollStaff & Record<string, unknown>)[],
    staffFilterConfig,
    { initialSortKey: "name", initialSortDir: "asc", initialPageSize: 10, urlKeyPrefix: "payroll-staff" }
  );

  const staffFilterBarFilters = useMemo(
    () => [
      { key: "property", label: "Property", value: String(staffTable.filters.property ?? ""), options: PROPERTY_OPTIONS, placeholder: "Property" },
      { key: "status", label: "Status", value: String(staffTable.filters.status ?? ""), options: STATUS_OPTIONS, placeholder: "Status" },
    ],
    [staffTable.filters]
  );

  const headerCheckRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (headerCheckRef.current) headerCheckRef.current.indeterminate = staffTable.isPartialSelected;
  }, [staffTable.isPartialSelected]);

  const stats = useMemo(() => {
    const active = staff.filter((s) => s.status === "Active");
    const nextPay = active[0]?.nextPayDate ?? "2026-02-28";
    const ytdGross = staff.reduce((s, e) => s + e.ytdGross, 0);
    const ytdTax = staff.reduce((s, e) => s + e.ytdTax, 0);
    const nextNet = 17524;
    return {
      activeCount: active.length,
      nextPayDate: nextPay,
      nextNet,
      ytdGross,
      ytdTax,
    };
  }, [staff]);

  const runPayrollSummary = useMemo(() => ({
    gross: 24200,
    cpp: 1210,
    ei: 384,
    federalTax: 3630,
    provincialTax: 1452,
    totalDeductions: 6676,
    net: 17524,
    employerCpp: 1210,
    employerEi: 537,
    totalEmployerCost: 25947,
  }), []);

  const handleProcessPayroll = () => {
    setPayrollHistory((prev) => [
      {
        id: `pr_${Date.now()}`,
        payDate: "2026-02-28",
        periodStart: "2026-02-15",
        periodEnd: "2026-02-28",
        employees: 8,
        gross: runPayrollSummary.gross,
        deductions: runPayrollSummary.totalDeductions,
        net: runPayrollSummary.net,
        entitySummary: "3 entities",
        status: "Processed",
      },
      ...prev,
    ]);
    showToast("success", `Payroll processed. ${formatCAD(runPayrollSummary.net)} disbursed.`);
    setRunPayrollOpen(false);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
            Household Payroll
          </h1>
          <p className="mt-1 text-sm text-muted">
            Payroll management for household staff across all properties
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
          >
            + Add Staff Member
          </button>
          <button
            type="button"
            onClick={() => setRunPayrollOpen(true)}
            className="rounded-lg border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
          >
            Run Payroll
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Active Staff</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-sidebar)]">{stats.activeCount} employees</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">Next Payroll</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-sidebar)]">{stats.nextPayDate} · {formatCAD(stats.nextNet)} net</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">YTD Gross Wages</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-sidebar)]">{formatCAD(stats.ytdGross)}</p>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase text-muted">YTD Tax Remitted</p>
          <p className="font-mono text-xl font-semibold text-[var(--color-sidebar)]">{formatCAD(stats.ytdTax)}</p>
        </div>
      </div>

      <div className="mt-6 flex gap-2 border-b border-border">
        {(["staff", "history", "tax"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`border-b-2 px-3 py-2 text-sm font-medium ${
              activeTab === tab ? "border-primary text-primary" : "border-transparent text-muted hover:text-[var(--color-sidebar)]"
            }`}
          >
            {tab === "staff" && "Staff Directory"}
            {tab === "history" && "Payroll History"}
            {tab === "tax" && "Tax Remittances"}
          </button>
        ))}
      </div>

      {activeTab === "staff" && (
        <>
          <div className="mt-6">
            <FilterBar
              searchPlaceholder="Search name, role, property..."
              searchValue={String(staffTable.filters.search ?? "")}
              onSearchChange={(v) => staffTable.setFilter("search", v)}
              filters={staffFilterBarFilters}
              onFilterChange={(k, v) => staffTable.setFilter(k, v)}
              activeFilterCount={staffTable.activeFilterCount}
              onClearAll={() => staffTable.clearAllFilters()}
              resultsLabel={staffTable.filteredCount === 0 ? "No staff match." : `Showing ${staffTable.filteredCount} staff.`}
            />
          </div>
          <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
                  <tr>
                    <th className="w-12 px-2 py-3">
                      <input ref={headerCheckRef} type="checkbox" checked={staffTable.isAllSelected} onChange={() => staffTable.toggleSelectAll()} className="rounded border-border" />
                    </th>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Property</th>
                    <th className="px-4 py-3 font-medium">Entity</th>
                    <th className="px-4 py-3 font-medium">Pay Type</th>
                    <th className="px-4 py-3 text-right font-medium">Annual Salary</th>
                    <th className="px-4 py-3 font-medium">Next Pay</th>
                    <th className="px-4 py-3 text-right font-medium">YTD Gross</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {staffTable.filteredCount === 0 ? (
                    <tr><td colSpan={11} className="px-4 py-12 text-center text-muted">No staff match your filters.</td></tr>
                  ) : (
                    staffTable.rows.map((row, idx) => (
                      <tr key={row.id} className={idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"}>
                        <td className="w-12 px-2 py-3">
                          <input type="checkbox" checked={staffTable.isSelected(row.id)} onChange={() => staffTable.toggleSelect(row.id)} className="rounded border-border" />
                        </td>
                        <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{row.name}</td>
                        <td className="px-4 py-3 text-muted">{row.role}</td>
                        <td className="px-4 py-3 text-muted">{row.property}</td>
                        <td className="px-4 py-3 text-muted">{row.entityName}</td>
                        <td className="px-4 py-3 text-muted">{row.payFrequency}</td>
                        <td className="px-4 py-3 text-right font-mono text-[var(--color-sidebar)]">{formatCAD(row.salary)}</td>
                        <td className="px-4 py-3 text-muted">{row.nextPayDate}</td>
                        <td className="px-4 py-3 text-right font-mono text-muted">{formatCAD(row.ytdGross)}</td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">{row.status}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="inline-flex gap-1">
                            <button type="button" className="text-xs font-medium text-primary hover:underline">View Profile</button>
                            <button type="button" className="text-xs text-muted hover:underline">Edit</button>
                            <button type="button" className="text-xs text-muted hover:underline">Run Off-Cycle Pay</button>
                            <button type="button" className="text-xs text-muted hover:underline">Generate T4</button>
                            <button type="button" className="text-xs text-muted hover:underline">Terminate</button>
                            <button type="button" className="text-xs text-muted hover:underline">Delete</button>
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {staffTable.filteredCount > 0 && (
              <Pagination page={staffTable.page} totalPages={staffTable.totalPages} pageSize={staffTable.pageSize} totalCount={staffTable.filteredCount} onPageChange={staffTable.setPage} onPageSizeChange={staffTable.setPageSize} />
            )}
          </div>
        </>
      )}

      {activeTab === "history" && (
        <div className="mt-6 overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--color-background)] text-xs text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Pay Date</th>
                  <th className="px-4 py-3 font-medium">Period</th>
                  <th className="px-4 py-3 font-medium">Employees</th>
                  <th className="px-4 py-3 text-right font-medium">Gross</th>
                  <th className="px-4 py-3 text-right font-medium">Deductions</th>
                  <th className="px-4 py-3 text-right font-medium">Net</th>
                  <th className="px-4 py-3 font-medium">Entity</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {payrollHistory.map((run) => (
                  <tr key={run.id} className="bg-surface">
                    <td className="px-4 py-3 font-mono text-muted">{run.payDate}</td>
                    <td className="px-4 py-3 text-muted">{run.periodStart} – {run.periodEnd}</td>
                    <td className="px-4 py-3 text-muted">{run.employees}</td>
                    <td className="px-4 py-3 text-right font-mono text-[var(--color-sidebar)]">{formatCAD(run.gross)}</td>
                    <td className="px-4 py-3 text-right font-mono text-muted">{formatCAD(run.deductions)}</td>
                    <td className="px-4 py-3 text-right font-mono text-[var(--color-sidebar)]">{formatCAD(run.net)}</td>
                    <td className="px-4 py-3 text-muted">{run.entitySummary}</td>
                    <td className="px-4 py-3"><span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">{run.status}</span></td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => setHistoryDetail(run)} className="text-xs font-medium text-primary hover:underline">View Details</button>
                      <button type="button" onClick={() => showToast("success", "Pay stubs downloaded (8 files)")} className="ml-1 text-xs text-muted hover:underline">Download Pay Stubs</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "tax" && (
        <div className="mt-6 overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--color-background)] text-xs text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Remittance Type</th>
                  <th className="px-4 py-3 font-medium">Period</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Due Date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">CRA Account</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {taxRemittances.map((tr) => (
                  <tr key={tr.id} className="bg-surface">
                    <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{tr.remittanceType}</td>
                    <td className="px-4 py-3 text-muted">{tr.period}</td>
                    <td className="px-4 py-3 text-right font-mono text-[var(--color-sidebar)]">{formatCAD(tr.amount)}</td>
                    <td className="px-4 py-3 text-muted">{tr.dueDate}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        tr.status === "Pending" ? "bg-amber-100 text-amber-800" : tr.status === "Submitted" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"
                      }`}>{tr.status}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-muted">{tr.craAccount}</td>
                    <td className="px-4 py-3 text-right">
                      {tr.status === "Pending" && (
                        <button type="button" onClick={() => setScheduleRemittance(tr)} className="text-xs font-medium text-primary hover:underline">Schedule Remittance</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={runPayrollOpen} onClose={() => setRunPayrollOpen(false)} title="Run Payroll — February 28, 2026" size="lg">
        <div className="space-y-4 text-sm">
          <p className="text-muted">Pay Period: Feb 15 – Feb 28, 2026</p>
          <p className="text-muted">Employees: 8 active staff</p>
          <div className="rounded-lg border border-border bg-background p-4">
            <h3 className="font-semibold text-[var(--color-sidebar)]">PAYROLL SUMMARY</h3>
            <hr className="my-2 border-border" />
            <div className="flex justify-between"><span>Gross Wages:</span><span className="font-mono">{formatCAD(runPayrollSummary.gross)}</span></div>
            <div className="flex justify-between"><span>CPP Contributions:</span><span className="font-mono">{formatCAD(runPayrollSummary.cpp)}</span></div>
            <div className="flex justify-between"><span>EI Premiums:</span><span className="font-mono">{formatCAD(runPayrollSummary.ei)}</span></div>
            <div className="flex justify-between"><span>Federal Tax:</span><span className="font-mono">{formatCAD(runPayrollSummary.federalTax)}</span></div>
            <div className="flex justify-between"><span>Provincial Tax (ON):</span><span className="font-mono">{formatCAD(runPayrollSummary.provincialTax)}</span></div>
            <hr className="my-2 border-border" />
            <div className="flex justify-between font-medium"><span>Total Deductions:</span><span className="font-mono">{formatCAD(runPayrollSummary.totalDeductions)}</span></div>
            <div className="flex justify-between font-medium"><span>Net Payroll:</span><span className="font-mono">{formatCAD(runPayrollSummary.net)}</span></div>
            <div className="flex justify-between"><span>Employer CPP:</span><span className="font-mono">{formatCAD(runPayrollSummary.employerCpp)}</span></div>
            <div className="flex justify-between"><span>Employer EI:</span><span className="font-mono">{formatCAD(runPayrollSummary.employerEi)}</span></div>
            <div className="flex justify-between font-medium"><span>Total Employer Cost:</span><span className="font-mono">{formatCAD(runPayrollSummary.totalEmployerCost)}</span></div>
          </div>
          <p className="text-muted">Journal Entries: 3 entities affected</p>
          <button type="button" className="text-sm font-medium text-primary hover:underline">Preview Journal Entries</button>
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <button type="button" onClick={() => setRunPayrollOpen(false)} className="rounded border border-border px-4 py-2 text-sm font-medium text-muted hover:bg-[var(--color-background)]">Cancel</button>
            <button type="button" onClick={handleProcessPayroll} className="rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">Process Payroll</button>
          </div>
        </div>
      </Modal>

      <SlideOverPanel open={!!historyDetail} onClose={() => setHistoryDetail(null)} title="Payroll Run Details">
        {historyDetail && (
          <div className="space-y-4">
            <p><span className="text-muted">Pay Date:</span> {historyDetail.payDate}</p>
            <p><span className="text-muted">Period:</span> {historyDetail.periodStart} – {historyDetail.periodEnd}</p>
            <p><span className="text-muted">Employees:</span> {historyDetail.employees}</p>
            <p><span className="text-muted">Net:</span> {formatCAD(historyDetail.net)}</p>
            <p className="text-sm text-muted">Per-employee breakdown would appear here.</p>
          </div>
        )}
      </SlideOverPanel>

      <ConfirmModal
        isOpen={!!scheduleRemittance}
        onClose={() => setScheduleRemittance(null)}
        onConfirm={() => { showToast("success", "Remittance scheduled"); setScheduleRemittance(null); }}
        title="Schedule remittance?"
        message={scheduleRemittance ? `Schedule ${scheduleRemittance.remittanceType} for ${scheduleRemittance.period} (${formatCAD(scheduleRemittance.amount)})?` : ""}
        confirmLabel="Schedule"
        confirmStyle="primary"
      />
    </div>
  );
}
