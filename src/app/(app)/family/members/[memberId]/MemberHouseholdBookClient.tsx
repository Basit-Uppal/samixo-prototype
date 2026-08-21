"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/formatCurrency";
import { useTableState } from "@/hooks/useTableState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { SlideOverPanel } from "@/components/SlideOverPanel";
import { ConfirmModal } from "@/components/ConfirmModal";
import { PersonalNetWorthStatement } from "@/components/PersonalNetWorthStatement";
import { useToast, type ToastType } from "@/components/Toast";
import {
  mockFamilyMembers,
  mockIncomeLedger,
  mockMemberTaxSummary,
  mockPersonalNetWorth,
  mockSalaryDivOptimization,
  type IncomeLedgerEntry,
  type IncomeType,
  type FamilyMember,
} from "@/mock/mockHouseholdBooks";
import { MOCK_ENTITIES_REGISTRY } from "@/mock/mockEntities";
import { MOCK_VAULT_DOCUMENTS } from "@/mock/mockGovernance";
import { deepClone } from "@/mock/mockApi";
import { getIncomeTypeColor, getIncomeTypeLabel } from "@/constants/incomeTypeColors";
import { AIAssistantCard } from "@/components/AIAssistantCard";
import { getPillsForPath } from "@/constants/familyAiPills";

const TABS = [
  { id: "income-ledger", label: "Income Ledger" },
  { id: "tax-position", label: "Tax Position" },
  { id: "personal-net-worth", label: "Personal Net Worth" },
  { id: "tax-slips", label: "Tax Slips" },
  { id: "optimizer", label: "Optimizer" },
  { id: "documents", label: "Documents" },
  { id: "wealth-statement", label: "Wealth Statement" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const SLIP_STATUS_CLASS: Record<string, string> = {
  Expected: "bg-amber-100 text-amber-800",
  Received: "bg-blue-100 text-blue-800",
  Filed: "bg-green-100 text-green-800",
};

/** Extra mock for Robert: RRSP lifetime, capital calls, installments */
const MEMBER_EXTRAS: Record<string, { rrspLifetime?: number; capitalCalls?: number; installmentAmount?: number }> = {
  mem_001: { rrspLifetime: 248000, capitalCalls: 650000, installmentAmount: 8929 },
};

export function MemberHouseholdBookClient({ memberId }: { memberId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const { show: showToast } = useToast();
  const searchParams = useSearchParams();
  const tabParamRaw = searchParams?.get("tab");
  const tabParam = tabParamRaw === "income" ? "income-ledger" : (tabParamRaw as TabId | null);
  const defaultTab: TabId = (tabParam && TABS.some((t) => t.id === tabParam)) ? tabParam : "income-ledger";
  const [activeTab, setActiveTabState] = useState<TabId>(defaultTab);

  useEffect(() => {
    if (tabParam && TABS.some((t) => t.id === tabParam)) setActiveTabState(tabParam as TabId);
  }, [tabParam]);

  const setActiveTab = (tab: TabId) => {
    setActiveTabState(tab);
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    if (tab === "income-ledger") params.delete("tab"); else params.set("tab", tab);
    const q = params.toString();
    router.replace(`${pathname}${q ? `?${q}` : ""}`, { scroll: false });
  };

  const member = useMemo(() => mockFamilyMembers.find((m) => m.id === memberId) ?? null, [memberId]);
  const taxSummary = useMemo(() => mockMemberTaxSummary.find((t) => t.memberId === memberId), [memberId]);
  const netWorth = useMemo(() => mockPersonalNetWorth.find((n) => n.memberId === memberId), [memberId]);
  const memberIncome = useMemo(() => mockIncomeLedger.filter((i) => i.memberId === memberId), [memberId]);
  const [incomeLedger, setIncomeLedger] = useState<IncomeLedgerEntry[]>(() => deepClone(memberIncome));
  useEffect(() => {
    setIncomeLedger(deepClone(mockIncomeLedger.filter((i) => i.memberId === memberId)));
  }, [memberId]);

  const entityOptions = useMemo(() => {
    const ids = new Set(memberIncome.map((i) => i.sourceEntityId));
    const names = new Map(MOCK_ENTITIES_REGISTRY.map((e) => [e.id, e.name]));
    return [
      { value: "", label: "All" },
      ...Array.from(ids).map((id) => ({ value: id, label: names.get(id) ?? memberIncome.find((i) => i.sourceEntityId === id)?.sourceEntityName ?? id })),
    ];
  }, [memberIncome]);

  const filterConfig = useMemo(
    () => ({
      search: { type: "search" as const, fields: ["description", "sourceEntityName"], searchType: "fuzzy" as const },
      incomeType: { field: "incomeType", type: "exact" as const },
      sourceEntityId: { field: "sourceEntityId", type: "exact" as const },
      taxYear: { field: "taxYear", type: "exact" as const },
      reconciled: {
        field: "reconciled",
        type: "exact" as const,
        predicate: (row: IncomeLedgerEntry & Record<string, unknown>, value: unknown) => {
          if (!value) return true;
          return value === "yes" ? row.reconciled === true : row.reconciled === false;
        },
      },
      slipStatus: { field: "slipStatus", type: "exact" as const },
    }),
    []
  );

  const table = useTableState<IncomeLedgerEntry & Record<string, unknown>>(
    incomeLedger as (IncomeLedgerEntry & Record<string, unknown>)[],
    filterConfig,
    { initialSortKey: "date", initialSortDir: "desc", initialPageSize: 10, idField: "id" }
  );

  const [viewEntry, setViewEntry] = useState<IncomeLedgerEntry | null>(null);
  const [editEntry, setEditEntry] = useState<IncomeLedgerEntry | null>(null);
  const [recordIncomeOpen, setRecordIncomeOpen] = useState(false);
  const [contributionOpen, setContributionOpen] = useState<"rrsp" | "tfsa" | null>(null);
  const [applyMixOpen, setApplyMixOpen] = useState(false);
  const [sliderSalary, setSliderSalary] = useState(144000);

  const roleBadge = member?.role === "Patriarch" ? "Patriarch" : member?.role === "Spouse" ? "Spouse" : "Adult Child";
  const color = member?.avatarColor ?? "#6B7280";
  const initials = member?.initials ?? "?";

  if (!member) {
    return (
      <div className="mx-auto max-w-[1400px] px-8 py-8">
        <p className="text-muted">Member not found.</p>
        <Link href="/family/members" className="mt-4 inline-block text-primary hover:underline">← All Members</Link>
      </div>
    );
  }

  const ytdTotal = incomeLedger.reduce((s, i) => s + i.grossAmount, 0);
  const estTaxTotal = taxSummary?.estimatedTaxLiability.total ?? 0;
  const taxPaid = taxSummary?.taxPaidYTD ?? 0;
  const taxOwing = taxSummary?.taxOwingBalance ?? 0;

  const incomeTypeFilterOptions = [
    { value: "", label: "All" },
    { value: "employment_salary", label: "Employment" },
    { value: "eligible_dividend", label: "Eligible Dividends" },
    { value: "non_eligible_dividend", label: "Non-Eligible Dividends" },
    { value: "interest", label: "Interest" },
    { value: "capital_gain", label: "Capital Gains" },
    { value: "trust_distribution", label: "Trust Distribution" },
    { value: "partnership_allocation", label: "Partnership" },
    { value: "other_income", label: "Other" },
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full text-xl font-medium text-white"
            style={{ backgroundColor: color }}
          >
            {initials}
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]" style={{ fontFamily: "var(--font-fraunces), serif" }}>
              {member.name}
            </h1>
            <div className="mt-1 flex items-center gap-2">
              <span className="rounded bg-[var(--color-background)] px-2 py-0.5 text-xs font-medium text-muted">
                {roleBadge}
              </span>
              <span className="text-sm text-muted">
                Ontario · {member.marginalTaxRate}% marginal
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRecordIncomeOpen(true)}
            className="rounded border border-primary bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20"
          >
            + Record Income
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("tax-position")}
            className="rounded border border-border bg-surface px-4 py-2 text-sm font-medium text-muted hover:bg-[var(--color-background)]"
          >
            View Tax Summary
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded border border-border bg-surface px-4 py-2 text-sm font-medium text-muted hover:bg-[var(--color-background)]"
          >
            Print Statement
          </button>
        </div>
      </div>

      {/* Tab pills */}
      <nav className="mt-6 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-primary text-white"
                : "bg-[var(--color-background)] text-muted hover:bg-white/10 hover:text-[var(--color-sidebar)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Tab content */}
      {activeTab === "income-ledger" && (
        <IncomeLedgerTab
          member={member}
          incomeLedger={incomeLedger}
          table={table}
          setIncomeLedger={setIncomeLedger}
          setActiveTab={setActiveTab}
          entityOptions={entityOptions}
          incomeTypeFilterOptions={incomeTypeFilterOptions}
          taxSummary={taxSummary}
          ytdTotal={ytdTotal}
          onViewEntry={setViewEntry}
          onEditEntry={setEditEntry}
          showToast={showToast}
        />
      )}
      {activeTab === "tax-position" && taxSummary && (
        <TaxPositionTab member={member} taxSummary={taxSummary} memberExtras={MEMBER_EXTRAS[memberId]} onRecordContribution={setContributionOpen} />
      )}
      {activeTab === "personal-net-worth" && netWorth && (
        <PersonalNetWorthTab netWorth={netWorth} showToast={showToast} onDownload={() => showToast("info", "Download triggered (prototype)")} />
      )}
      {activeTab === "tax-slips" && (
        <TaxSlipsTab entries={incomeLedger} showToast={showToast} />
      )}
      {activeTab === "optimizer" && (
        <OptimizerTab
          memberId={memberId}
          member={member}
          sliderSalary={sliderSalary}
          setSliderSalary={setSliderSalary}
          onApplyMix={() => setApplyMixOpen(true)}
          showToast={showToast}
        />
      )}
      {activeTab === "documents" && <DocumentsTab memberId={memberId} />}
      {activeTab === "wealth-statement" && member && taxSummary && netWorth && (
        <WealthStatementTab member={member} taxSummary={taxSummary} netWorth={netWorth} memberExtras={MEMBER_EXTRAS[memberId]} />
      )}

      {/* Slide-overs */}
      <SlideOverPanel open={!!viewEntry} onClose={() => setViewEntry(null)} title="Income Entry Detail">
        {viewEntry && <IncomeViewDetail entry={viewEntry} member={member} onClose={() => setViewEntry(null)} />}
      </SlideOverPanel>
      <SlideOverPanel open={!!editEntry} onClose={() => setEditEntry(null)} title="Edit Income Entry">
        {editEntry && (
          <IncomeEditForm
            entry={editEntry}
            entities={entityOptions}
            onSave={(updated) => {
              setIncomeLedger((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
              showToast("success", "Income entry updated");
              setEditEntry(null);
            }}
            onClose={() => setEditEntry(null)}
          />
        )}
      </SlideOverPanel>
      <SlideOverPanel open={recordIncomeOpen} onClose={() => setRecordIncomeOpen(false)} title="Record Income">
        <RecordIncomeForm
          memberId={memberId}
          memberName={member.name}
          entities={entityOptions}
          onSave={(entry) => {
            setIncomeLedger((prev) => [...prev, entry]);
            showToast("success", "Income recorded");
            setRecordIncomeOpen(false);
          }}
          onSaveAndAddAnother={(entry) => {
            setIncomeLedger((prev) => [...prev, entry]);
            showToast("success", "Income recorded");
          }}
          onClose={() => setRecordIncomeOpen(false)}
        />
      </SlideOverPanel>
      {contributionOpen && (
        <ContributionSlideOver
          accountType={contributionOpen}
          member={member}
          onSave={() => {
            showToast("success", `${contributionOpen.toUpperCase()} contribution recorded`);
            setContributionOpen(null);
          }}
          onClose={() => setContributionOpen(null)}
        />
      )}
      {applyMixOpen && memberId === "mem_001" && (
        <ConfirmModal
          isOpen={true}
          onClose={() => setApplyMixOpen(false)}
          onConfirm={() => {
            showToast("success", "Extraction mix updated for FY2026");
            setApplyMixOpen(false);
          }}
          title="Update Robert's 2026 salary/dividend mix?"
          message={`Salary: ${formatCurrency(sliderSalary)} | Dividends: ${formatCurrency(228000 - sliderSalary)}`}
          confirmLabel="Apply"
          confirmStyle="primary"
        />
      )}

      <section className="mt-8">
        <AIAssistantCard greeting={`${member.name} — Household Book`} placeholder="Ask about income, tax, or optimizer…" pills={getPillsForPath(pathname ?? `/family/members/${memberId}`, searchParams?.get("tab") ?? activeTab)} />
      </section>
    </div>
  );
}

function IncomeLedgerTab({
  member,
  incomeLedger,
  table,
  setIncomeLedger,
  setActiveTab,
  entityOptions,
  incomeTypeFilterOptions,
  taxSummary,
  ytdTotal,
  onViewEntry,
  onEditEntry,
  showToast,
}: {
  member: FamilyMember;
  incomeLedger: IncomeLedgerEntry[];
  table: ReturnType<typeof useTableState<IncomeLedgerEntry & Record<string, unknown>>>;
  setIncomeLedger: React.Dispatch<React.SetStateAction<IncomeLedgerEntry[]>>;
  setActiveTab: (tab: TabId) => void;
  entityOptions: { value: string; label: string }[];
  incomeTypeFilterOptions: { value: string; label: string }[];
  taxSummary: typeof mockMemberTaxSummary[0] | undefined;
  ytdTotal: number;
  onViewEntry: (e: IncomeLedgerEntry) => void;
  onEditEntry: (e: IncomeLedgerEntry) => void;
  showToast: (type: ToastType, message: string) => void;
}) {
  const unreconciled = useMemo(() => incomeLedger.filter((e) => !e.reconciled), [incomeLedger]);
  const unreconciledCount = unreconciled.length;
  const unreconciledSum = unreconciled.reduce((s, e) => s + e.grossAmount, 0);
  const allReconciled = unreconciledCount === 0;

  const filterBarFilters = useMemo(
    () => [
      { key: "incomeType", label: "Income Type", value: String(table.filters.incomeType ?? ""), options: incomeTypeFilterOptions, placeholder: "Income Type" },
      { key: "sourceEntityId", label: "Source Entity", value: String(table.filters.sourceEntityId ?? ""), options: entityOptions, placeholder: "Source Entity" },
      { key: "taxYear", label: "Tax Year", value: String(table.filters.taxYear ?? ""), options: [{ value: "", label: "All" }, { value: "2026", label: "2026" }, { value: "2025", label: "2025" }, { value: "2024", label: "2024" }], placeholder: "Tax Year" },
      { key: "reconciled", label: "Reconciled", value: String(table.filters.reconciled ?? ""), options: [{ value: "", label: "All" }, { value: "yes", label: "Reconciled" }, { value: "no", label: "Unreconciled" }], placeholder: "Reconciled" },
      { key: "slipStatus", label: "Slip Status", value: String(table.filters.slipStatus ?? ""), options: [{ value: "", label: "All" }, { value: "Expected", label: "Expected" }, { value: "Received", label: "Received" }, { value: "Filed", label: "Filed" }], placeholder: "Slip Status" },
    ],
    [table.filters, incomeTypeFilterOptions, entityOptions]
  );

  return (
    <div className="mt-8 flex gap-6">
      <div className="min-w-0 flex-1">
        {allReconciled && (
          <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-900">
            ✓ All income entries reconciled for FY2026
          </div>
        )}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-card border border-border bg-surface p-4 shadow-card">
            <p className="text-xs font-medium uppercase text-muted">Total YTD Income</p>
            <p className="font-mono text-lg font-semibold">{formatCurrency(ytdTotal)}</p>
          </div>
          <div className="rounded-card border border-border bg-surface p-4 shadow-card">
            <p className="text-xs font-medium uppercase text-muted">Est. Tax Liability</p>
            <p className="font-mono text-lg font-semibold">{formatCurrency(taxSummary?.estimatedTaxLiability.total ?? 0)}</p>
          </div>
          <div className="rounded-card border border-border bg-surface p-4 shadow-card">
            <p className="text-xs font-medium uppercase text-muted">Tax Paid/Withheld</p>
            <p className="font-mono text-lg font-semibold">{formatCurrency(taxSummary?.taxPaidYTD ?? 0)}</p>
          </div>
          <div className="rounded-card border border-border bg-surface p-4 shadow-card">
            <p className="text-xs font-medium uppercase text-muted">Owing/Overpaid</p>
            <p className={`font-mono text-lg font-semibold ${(taxSummary?.taxOwingBalance ?? 0) > 0 ? "text-amber-600" : ""}`}>{formatCurrency(taxSummary?.taxOwingBalance ?? 0)}</p>
          </div>
          {unreconciledCount > 0 && (
            <div className="rounded-card border border-amber-200 bg-amber-50 p-4 shadow-card sm:col-span-2 sm:col-start-1">
              <p className="text-xs font-medium uppercase text-amber-700">Unreconciled</p>
              <p className="font-mono text-lg font-semibold text-amber-800">{unreconciledCount} {unreconciledCount === 1 ? "entry" : "entries"} · {formatCurrency(unreconciledSum)}</p>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">View:</span>
          <button type="button" onClick={() => table.setFilter("reconciled", "")} className={`rounded px-3 py-1.5 text-sm font-medium ${table.filters.reconciled === "" || table.filters.reconciled == null ? "bg-primary/10 text-primary" : "bg-[var(--color-background)] text-muted hover:bg-white/10"}`}>All Entries</button>
          <button type="button" onClick={() => table.setFilter("reconciled", "no")} className={`rounded px-3 py-1.5 text-sm font-medium ${table.filters.reconciled === "no" ? "bg-amber-100 text-amber-800" : "bg-[var(--color-background)] text-muted hover:bg-white/10"}`}>Unreconciled Only</button>
        </div>

        <FilterBar
          searchPlaceholder="Search description, source entity..."
          searchValue={String(table.filters.search ?? "")}
          onSearchChange={(v) => table.setFilter("search", v)}
          filters={filterBarFilters}
          onFilterChange={(k, v) => table.setFilter(k, v)}
          activeFilterCount={table.activeFilterCount}
          onClearAll={() => table.clearAllFilters()}
          resultsLabel={table.filteredCount === 0 ? "No entries." : `Showing ${table.filteredCount} entry(ies).`}
        />

        <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="w-8 px-4 py-3" />
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Income Type</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 font-medium">Source Entity</th>
                <th className="px-4 py-3 text-right font-medium">Gross</th>
                <th className="px-4 py-3 text-right font-medium">Taxable</th>
                <th className="px-4 py-3 text-right font-medium">Est. Tax</th>
                <th className="px-4 py-3 font-medium">Slip</th>
                <th className="px-4 py-3 font-medium">Reconciled</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => {
                const entry = row as unknown as IncomeLedgerEntry;
                const pillColor = getIncomeTypeColor(entry.incomeType);
                const pillLabel = getIncomeTypeLabel(entry.incomeType);
                const taxable = entry.taxableAmount ?? entry.grossAmount;
                const estTax = entry.estimatedTax ?? Math.round((taxable * member.marginalTaxRate) / 100);
                const isUnreconciled = !entry.reconciled;
                return (
                  <tr key={entry.id} className={`border-t border-border hover:bg-[var(--color-background)]/50 ${isUnreconciled ? "bg-amber-50/80" : ""}`}>
                    <td className="px-4 py-2"><input type="checkbox" className="rounded" /></td>
                    <td className="px-4 py-2 text-muted">{entry.date}</td>
                    <td className="px-4 py-2">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="rounded-full border-l-2 px-2 py-0.5 text-xs font-medium" style={{ borderColor: pillColor, backgroundColor: `${pillColor}20` }}>{pillLabel}</span>
                        {isUnreconciled && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">⚠ Unreconciled</span>}
                      </span>
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-2" title={entry.description}>{entry.description}</td>
                    <td className="px-4 py-2 text-muted">{entry.sourceEntityName ?? entry.sourceEntityId}</td>
                    <td className="px-4 py-2 text-right font-mono">{formatCurrency(entry.grossAmount)}</td>
                    <td className="px-4 py-2 text-right font-mono" title={entry.incomeType === "capital_gain" && entry.taxableAmount ? `50% of ${formatCurrency(entry.grossAmount)} = ${formatCurrency(entry.taxableAmount)}` : entry.incomeType === "eligible_dividend" && entry.grossUpFactor ? `${formatCurrency(entry.grossAmount)} × 1.38 = ${formatCurrency(Math.round(entry.grossAmount * entry.grossUpFactor))} grossed-up` : undefined}>
                      {formatCurrency(taxable)}
                    </td>
                    <td className={`px-4 py-2 text-right font-mono ${estTax > 25000 ? "text-red-600" : estTax > 10000 ? "text-amber-600" : ""}`}>{formatCurrency(estTax)}</td>
                    <td className="px-4 py-2">
                      <span className={`rounded px-2 py-0.5 text-xs ${SLIP_STATUS_CLASS[entry.slipStatus] ?? "bg-gray-100"}`}>{entry.slipType} · {entry.slipStatus}</span>
                    </td>
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIncomeLedger((prev) => prev.map((e) => (e.id === entry.id ? { ...e, reconciled: !e.reconciled } : e)));
                          showToast("success", entry.reconciled ? "Marked unreconciled" : "Marked reconciled");
                        }}
                        className={`text-lg ${entry.reconciled ? "text-green-600" : "text-red-600"}`}
                        title={entry.reconciled ? "Mark unreconciled" : "Mark reconciled"}
                      >
                        {entry.reconciled ? "✓" : "✗"}
                      </button>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex flex-wrap gap-1">
                        <button type="button" onClick={() => onViewEntry(entry)} className="text-primary hover:underline">View</button>
                        <button type="button" onClick={() => onEditEntry(entry)} className="text-primary hover:underline">Edit</button>
                        {isUnreconciled && (
                          <button
                            type="button"
                            onClick={() => {
                              setIncomeLedger((prev) => prev.map((e) => (e.id === entry.id ? { ...e, reconciled: true } : e)));
                              showToast("success", "Marked reconciled");
                            }}
                            className="text-amber-600 hover:underline"
                          >
                            Mark Reconciled
                          </button>
                        )}
                        <button type="button" onClick={() => showToast("info", "Generate slip (prototype)")} className="text-muted hover:underline">Slip</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination page={table.page} totalPages={table.totalPages} pageSize={table.pageSize} totalCount={table.filteredCount} onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />
      </div>

      <aside className="w-[280px] shrink-0">
        <div className="sticky top-4 rounded-card border border-border bg-white p-4 shadow-card">
          <h3 className="font-display text-sm font-semibold text-[var(--color-sidebar)]">YTD Income Summary</h3>
          <div className="mt-3 space-y-2">
            {(["employment_salary", "eligible_dividend", "capital_gain", "interest", "trust_distribution", "trust_dividend", "trust_capital_gain"] as const).map((type) => {
              const total = (table.allRows as unknown as IncomeLedgerEntry[]).filter((r) => r.incomeType === type).reduce((s, r) => s + r.grossAmount, 0);
              if (total === 0) return null;
              const color = getIncomeTypeColor(type);
              const pct = ytdTotal > 0 ? ((total / ytdTotal) * 100).toFixed(1) : "0";
              return (
                <div key={type} className="flex items-center gap-2">
                  <span className="w-2 shrink-0 rounded" style={{ height: 8, backgroundColor: color }} />
                  <span className="min-w-0 flex-1 truncate text-xs text-muted">{getIncomeTypeLabel(type)}</span>
                  <span className="font-mono text-xs">{formatCurrency(total)} {pct}%</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 border-t border-border pt-4 text-xs">
            <div className="flex justify-between"><span className="text-muted">Total Gross</span><span className="font-mono">{formatCurrency(taxSummary?.ytdIncome.totalGross ?? 0)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Total Taxable</span><span className="font-mono">{formatCurrency(taxSummary?.ytdIncome.totalTaxable ?? 0)}</span></div>
            <div className="border-t border-border my-2" />
            <div className="flex justify-between"><span className="text-muted">Est. Federal</span><span className="font-mono">{formatCurrency(taxSummary?.estimatedTaxLiability.federal ?? 0)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Est. Provincial</span><span className="font-mono">{formatCurrency(taxSummary?.estimatedTaxLiability.provincial ?? 0)}</span></div>
            <div className="border-t border-border my-2" />
            <div className="flex justify-between"><span className="text-muted">Est. Total Tax</span><span className="font-mono font-semibold">{formatCurrency(taxSummary?.estimatedTaxLiability.total ?? 0)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Tax Paid</span><span className="font-mono">({formatCurrency(taxSummary?.taxPaidYTD ?? 0)})</span></div>
            <div className="border-t border-border my-2" />
            <div className="flex justify-between font-medium"><span>Balance Owing (est.)</span><span className="font-mono">{formatCurrency(taxSummary?.taxOwingBalance ?? 0)}</span></div>
            <p className="mt-2 text-muted">Effective avg: {taxSummary?.averageRate.toFixed(2)}% · Marginal: {taxSummary?.marginalRate}%</p>
          </div>
          <button type="button" onClick={() => setActiveTab("tax-position")} className="mt-3 w-full rounded border border-border py-2 text-sm font-medium text-primary hover:bg-primary/5">
            View Full Tax Position →
          </button>
        </div>
      </aside>
    </div>
  );
}

function TaxPositionTab({
  member,
  taxSummary,
  memberExtras,
  onRecordContribution,
}: {
  member: FamilyMember;
  taxSummary: NonNullable<typeof mockMemberTaxSummary[0]>;
  memberExtras?: { rrspLifetime?: number; capitalCalls?: number; installmentAmount?: number };
  onRecordContribution: (type: "rrsp" | "tfsa") => void;
}) {
  const divCredit = 12571;
  const bpaCredit = 2180;
  const netOwing = taxSummary.estimatedTaxLiability.total - divCredit - bpaCredit;
  const installment = memberExtras?.installmentAmount;

  return (
    <div className="mt-8 space-y-8">
      <div className="rounded-card border border-border bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Tax Waterfall</h2>
        <div className="mt-4 space-y-2 font-mono text-sm">
          <div className="flex justify-between"><span>Total Income</span><span>{formatCurrency(taxSummary.ytdIncome.totalGross)}</span></div>
          <div className="flex justify-between text-amber-600"><span>Capital Gain Inclusion (50%)</span><span>({formatCurrency((taxSummary.ytdIncome.capitalGains ?? 0) / 2)})</span></div>
          <div className="flex justify-between border-t border-border pt-2"><span>Total Taxable</span><span>{formatCurrency(taxSummary.ytdIncome.totalTaxable)}</span></div>
          <div className="flex justify-between text-amber-600"><span>Federal Tax</span><span>({formatCurrency(taxSummary.estimatedTaxLiability.federal)})</span></div>
          <div className="flex justify-between text-amber-600"><span>Provincial Tax</span><span>({formatCurrency(taxSummary.estimatedTaxLiability.provincial)})</span></div>
          <div className="flex justify-between text-teal-600"><span>Dividend Tax Credit</span><span>+{formatCurrency(divCredit)}</span></div>
          <div className="flex justify-between text-teal-600"><span>Basic Personal Amount</span><span>+{formatCurrency(bpaCredit)}</span></div>
          <div className="flex justify-between border-t-2 border-border pt-2 font-semibold"><span>NET TAX OWING</span><span>{formatCurrency(Math.max(0, netOwing))}</span></div>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-card border border-border bg-white p-5 shadow-card">
          <h3 className="font-semibold text-[var(--color-sidebar)]">RRSP</h3>
          <p className="mt-2 text-sm text-muted">Current Room: {formatCurrency(member.rrspRoom)} {member.rrspRoom === 0 ? "(exhausted)" : ""}</p>
          {memberExtras?.rrspLifetime != null && <p className="text-sm text-muted">Lifetime Contributions: {formatCurrency(memberExtras.rrspLifetime)}</p>}
          <p className="mt-1 text-xs text-muted">Status: {member.rrspRoom === 0 ? "Fully utilized" : "Room available"}</p>
          <button type="button" onClick={() => onRecordContribution("rrsp")} className="mt-3 text-sm text-primary hover:underline">View History</button>
        </div>
        <div className="rounded-card border border-border bg-white p-5 shadow-card">
          <h3 className="font-semibold text-[var(--color-sidebar)]">TFSA</h3>
          <p className="mt-2 text-sm text-muted">Current Room: {formatCurrency(member.tfsaRoom)}</p>
          <p className="text-sm text-muted">Lifetime Limit: $95,000</p>
          <p className="text-xs text-muted">Status: Room available</p>
          <button type="button" onClick={() => onRecordContribution("tfsa")} className="mt-3 text-sm text-teal-600 hover:underline">Add Contribution</button>
        </div>
      </div>

      {installment != null && taxSummary.taxOwingBalance > 3000 && (
        <div className="rounded-card border border-border bg-white p-5 shadow-card">
          <h3 className="font-semibold text-[var(--color-sidebar)]">Estimated Installments — 2026</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {["Mar 15", "Jun 15", "Sep 15", "Dec 15"].map((d) => (
              <li key={d} className="flex justify-between"><span>{d}</span><span className="font-mono">{formatCurrency(installment)} <button type="button" className="ml-2 text-primary hover:underline">Schedule</button></span></li>
            ))}
          </ul>
          <p className="mt-3 text-xs italic text-muted">CRA installment thresholds: tax owed &gt;$3,000 in current and either of the two prior years requires quarterly installments.</p>
        </div>
      )}
    </div>
  );
}

function PersonalNetWorthTab({ netWorth, showToast, onDownload }: { netWorth: typeof mockPersonalNetWorth[0]; showToast: (type: ToastType, message: string) => void; onDownload: () => void }) {
  return (
    <div className="mt-8 max-w-2xl">
      <PersonalNetWorthStatement
        data={netWorth}
        asOfDateLabel="As of March 1, 2026"
        updatedLabel="Updated 2 hours ago"
        showDownloadButton
        onDownload={onDownload}
      />
    </div>
  );
}

function TaxSlipsTab({ entries, showToast }: { entries: IncomeLedgerEntry[]; showToast: (type: ToastType, message: string) => void }) {
  const bySlip = useMemo(() => {
    const map = new Map<string, IncomeLedgerEntry[]>();
    entries.forEach((e) => {
      const key = `${e.slipType}-${e.sourceEntityId}-${e.taxYear}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(e);
    });
    return Array.from(map.entries()).map(([key, items]) => ({ key, slipType: items[0].slipType, issuer: items[0].sourceEntityName ?? items[0].sourceEntityId, taxYear: items[0].taxYear, amount: items.reduce((s, i) => s + i.grossAmount, 0), status: items[0].slipStatus }));
  }, [entries]);
  const received = bySlip.filter((s) => s.status === "Received" || s.status === "Filed").length;
  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-card border border-border bg-white p-5 shadow-card">
        <h3 className="font-semibold text-[var(--color-sidebar)]">Filing Checklist</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {bySlip.slice(0, 6).map((s) => (
            <li key={s.key} className="flex justify-between">
              <span>{s.slipType} ({s.issuer})</span>
              <span className={s.status === "Received" || s.status === "Filed" ? "text-green-600" : "text-amber-600"}>{s.status === "Received" || s.status === "Filed" ? "● Received ✓" : "○ Expected"}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">{received} of {bySlip.length} slips received</p>
      </div>
      <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--color-background)] text-muted"><tr><th className="px-4 py-3 text-left font-medium">Slip Type</th><th className="px-4 py-3 text-left font-medium">Issuer</th><th className="px-4 py-3 text-left font-medium">Tax Year</th><th className="px-4 py-3 text-right font-medium">Amount</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Actions</th></tr></thead>
          <tbody>
            {bySlip.map((s) => (
              <tr key={s.key} className="border-t border-border">
                <td className="px-4 py-2">{s.slipType}</td><td className="px-4 py-2">{s.issuer}</td><td className="px-4 py-2">{s.taxYear}</td><td className="px-4 py-2 text-right font-mono">{formatCurrency(s.amount)}</td>
                <td className="px-4 py-2"><span className={`rounded px-2 py-0.5 text-xs ${SLIP_STATUS_CLASS[s.status]}`}>{s.status}</span></td>
                <td className="px-4 py-2"><button type="button" onClick={() => showToast("info", "Upload slip (prototype)")} className="text-primary hover:underline">Upload</button> <button type="button" onClick={() => showToast("info", "Match to income (prototype)")} className="text-primary hover:underline">Match</button> <button type="button" onClick={() => showToast("info", "Mark filed (prototype)")} className="text-primary hover:underline">Mark Filed</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OptimizerTab({
  memberId,
  member,
  sliderSalary,
  setSliderSalary,
  onApplyMix,
  showToast,
}: {
  memberId: string;
  member: FamilyMember;
  sliderSalary: number;
  setSliderSalary: (v: number) => void;
  onApplyMix: () => void;
  showToast: (type: ToastType, message: string) => void;
}) {
  const opt = mockSalaryDivOptimization;
  const isRobert = memberId === "mem_001";
  const totalExtraction = 228000;
  const dividends = totalExtraction - sliderSalary;
  const liveTax = Math.round((sliderSalary * (member.marginalTaxRate / 100)) + (dividends * 0.2481));
  const liveRate = totalExtraction > 0 ? ((liveTax / totalExtraction) * 100).toFixed(1) : "0";

  return (
    <div className="mt-8 space-y-6">
      {isRobert && (
        <>
          <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
            <table className="min-w-full text-sm">
              <thead className="bg-[var(--color-background)] text-muted">
                <tr><th className="px-4 py-3 text-left font-medium">Scenario</th><th className="px-4 py-3 text-right font-medium">Salary</th><th className="px-4 py-3 text-right font-medium">Dividends</th><th className="px-4 py-3 text-right font-medium">Total Tax</th><th className="px-4 py-3 text-right font-medium">RRSP Room</th><th className="px-4 py-3 text-right font-medium">CPP Cost</th><th className="px-4 py-3 text-right font-medium">Effective Rate</th><th className="px-4 py-3 font-medium">Recommendation</th></tr>
              </thead>
              <tbody>
                {opt.scenarios.map((s) => (
                  <tr key={s.id} className={`border-t border-border ${s.id === opt.recommendation ? "bg-primary/5 border-l-4 border-l-primary" : ""}`}>
                    <td className="px-4 py-2">{s.label}</td><td className="px-4 py-2 text-right font-mono">{formatCurrency(s.salary)}</td><td className="px-4 py-2 text-right font-mono">{formatCurrency(s.dividends)}</td><td className="px-4 py-2 text-right font-mono">{formatCurrency(s.totalTax)}</td><td className="px-4 py-2 text-right font-mono">{formatCurrency(s.rrspRoom)}</td><td className="px-4 py-2 text-right font-mono">{formatCurrency(s.cppCost)}</td><td className="px-4 py-2 text-right">{s.effectiveRate}%</td><td className="px-4 py-2">{s.id === opt.recommendation ? "✓ Recommended" : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="rounded-card border border-border bg-white p-5 shadow-card">
            <h3 className="font-semibold text-[var(--color-sidebar)]">Adjust this year&apos;s mix</h3>
            <div className="mt-4">
              <label className="text-sm text-muted">Salary: {formatCurrency(sliderSalary)}</label>
              <input type="range" min={0} max={totalExtraction} step={1000} value={sliderSalary} onChange={(e) => setSliderSalary(Number(e.target.value))} className="mt-2 w-full" />
            </div>
            <p className="mt-2 text-sm">Dividends: {formatCurrency(dividends)} (auto)</p>
            <p className="mt-2 font-mono text-sm">Total Tax: {formatCurrency(liveTax)} · Effective: {liveRate}%</p>
            <button type="button" onClick={onApplyMix} className="mt-4 rounded border border-primary bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20">Apply This Mix</button>
          </div>
          <div className="rounded-card border border-teal-200 bg-teal-50/50 p-5 shadow-card">
            <p className="text-sm text-teal-900">✨ At current income levels, Robert&apos;s optimal mix is $144,000 salary + $84,000 eligible dividends. This maximizes after-tax cash while preserving $25,920 of RRSP contribution room. Tip: If RRSP room is not needed this year, shifting $50,000 from salary to dividends saves ~$6,840 in tax.</p>
          </div>
        </>
      )}
      {!isRobert && (
        <div className="rounded-card border border-border bg-white p-6 shadow-card">
          <p className="text-muted">Simplified optimizer view for {member.name}. Salary/dividend mix is primarily optimized for the principal (Robert).</p>
        </div>
      )}
    </div>
  );
}

function DocumentsTab({ memberId }: { memberId: string }) {
  const member = mockFamilyMembers.find((m) => m.id === memberId);
  const entityIds = member?.entities ?? [];
  const filtered = MOCK_VAULT_DOCUMENTS.filter((d) => entityIds.includes(d.entityId));
  return (
    <div className="mt-8">
      <p className="text-sm text-muted">Documents tagged or linked to this member&apos;s entities.</p>
      <div className="mt-4 rounded-card border border-border bg-surface p-6 shadow-card">
        <p className="text-muted">{filtered.length} document(s) · [+ Upload Document] pre-fills member tag.</p>
      </div>
    </div>
  );
}

function WealthStatementTab(
  { member, taxSummary, netWorth, memberExtras }: { member: FamilyMember; taxSummary: NonNullable<typeof mockMemberTaxSummary[0]>; netWorth: NonNullable<typeof mockPersonalNetWorth[0]>; memberExtras?: { capitalCalls?: number } }
) {
  const memberIncome = mockIncomeLedger.filter((i) => i.memberId === member.id);
  const totalLiquid = (netWorth.cashPersonal ?? 0) + (netWorth.personalInvestments ?? 0) + (netWorth.tfsa ?? 0);
  const taxOwing = taxSummary.taxOwingBalance;
  const capitalCalls = memberExtras?.capitalCalls ?? 0;
  const netFreeCash = totalLiquid - taxOwing - capitalCalls;
  const cashStatus = netFreeCash > 500000 ? "✓ Sufficient" : netFreeCash >= 100000 ? "⚠ Moderate" : "✗ Low";

  return (
    <div className="mt-8 space-y-8">
      <div className="flex justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--color-sidebar)]" style={{ fontFamily: "var(--font-fraunces), serif" }}>{member.name} — Personal Wealth Statement</h2>
          <p className="text-sm text-muted">As of March 1, 2026</p>
        </div>
        <button type="button" onClick={() => window.print()} className="rounded border border-border px-4 py-2 text-sm font-medium hover:bg-[var(--color-background)]">Print This Statement</button>
      </div>

      <section>
        <h3 className="font-display text-base font-semibold text-[var(--color-sidebar)]">Section A: Personal Income Summary (YTD)</h3>
        <div className="mt-4 overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--color-background)] text-muted"><tr><th className="px-4 py-3 text-left font-medium">Income Type</th><th className="px-4 py-3 text-right font-medium">Gross</th><th className="px-4 py-3 text-right font-medium">Taxable</th><th className="px-4 py-3 text-right font-medium">Est. Tax</th><th className="px-4 py-3 text-right font-medium">After-Tax</th></tr></thead>
            <tbody>
              {memberIncome.map((e) => {
                const tax = e.estimatedTax ?? 0;
                const afterTax = e.grossAmount - tax;
                const pillColor = getIncomeTypeColor(e.incomeType);
                const pillLabel = getIncomeTypeLabel(e.incomeType);
                return (
                  <tr key={e.id} className="border-t border-border">
                    <td className="px-4 py-2"><span className="rounded border-l-2 px-2 py-0.5 text-xs font-medium" style={{ borderColor: pillColor, backgroundColor: `${pillColor}20` }}>{pillLabel}</span></td>
                    <td className="px-4 py-2 text-right font-mono">{formatCurrency(e.grossAmount)}</td>
                    <td className="px-4 py-2 text-right font-mono">{formatCurrency(e.taxableAmount ?? e.grossAmount)}</td>
                    <td className="px-4 py-2 text-right font-mono">{formatCurrency(tax)}</td>
                    <td className="px-4 py-2 text-right font-mono">{formatCurrency(afterTax)}</td>
                  </tr>
                );
              })}
              <tr className="border-t-2 border-border font-medium"><td className="px-4 py-2">TOTAL</td><td className="px-4 py-2 text-right font-mono">{formatCurrency(taxSummary.ytdIncome.totalGross)}</td><td className="px-4 py-2 text-right font-mono">{formatCurrency(taxSummary.ytdIncome.totalTaxable)}</td><td className="px-4 py-2 text-right font-mono">{formatCurrency(taxSummary.estimatedTaxLiability.total)}</td><td className="px-4 py-2 text-right font-mono">{formatCurrency(taxSummary.ytdIncome.totalGross - taxSummary.estimatedTaxLiability.total)}</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">Marginal rate: {taxSummary.marginalRate}% · Average effective rate: {taxSummary.averageRate.toFixed(2)}%</p>
        {(member.rrspRoom > 0 || member.tfsaRoom > 0) && <p className="mt-1 text-sm text-teal-600">RRSP Room: {formatCurrency(member.rrspRoom)} · TFSA Room: {formatCurrency(member.tfsaRoom)}</p>}
        <p className="mt-4 text-xs italic text-muted">Tax estimates are preliminary. Eligible dividends grossed up 1.38× then credited at 15.0198%. Capital gains use 50% inclusion rate. Final amounts subject to T1 filing.</p>
      </section>

      <section>
        <h3 className="font-display text-base font-semibold text-[var(--color-sidebar)]">Section B: Personal Net Worth</h3>
        <div className="mt-4 max-w-2xl"><PersonalNetWorthStatement data={netWorth} /></div>
      </section>

      <section>
        <h3 className="font-display text-base font-semibold text-[var(--color-sidebar)]">Section C: Cash Available</h3>
        <div className="mt-4 rounded-card border border-border bg-white p-5 shadow-card max-w-md">
          <div className="flex justify-between text-sm"><span>Total Liquid</span><span className="font-mono">{formatCurrency(totalLiquid)}</span></div>
          <div className="flex justify-between text-sm text-amber-600"><span>Less: Tax Balance Owing</span><span className="font-mono">({formatCurrency(taxOwing)})</span></div>
          {capitalCalls > 0 && <div className="flex justify-between text-sm text-amber-600"><span>Less: Committed Capital Calls</span><span className="font-mono">({formatCurrency(capitalCalls)})</span></div>}
          <div className="border-t border-border my-2" />
          <div className="flex justify-between font-medium"><span>Net Free Cash (est.)</span><span className="font-mono">{formatCurrency(netFreeCash)}</span></div>
          <p className={`mt-2 text-sm font-medium ${cashStatus.startsWith("✓") ? "text-green-600" : cashStatus.startsWith("⚠") ? "text-amber-600" : "text-red-600"}`}>Status: {cashStatus}</p>
        </div>
      </section>

      <section>
        <h3 className="font-display text-base font-semibold text-[var(--color-sidebar)]">Section D: Key Tax Dates</h3>
        <div className="mt-4 rounded-card border border-border bg-white p-5 shadow-card max-w-md">
          <ul className="space-y-2 text-sm">
            {member.id === "mem_001" && taxSummary.taxOwingBalance > 3000 && <><li className="flex justify-between"><span>Mar 15 Q1 Installment — Federal</span><span className="font-mono">$8,929 <button type="button" className="text-primary hover:underline">Schedule</button></span></li><li className="flex justify-between"><span>Mar 15 Q1 Installment — Provincial</span><span className="font-mono">$4,464 <button type="button" className="text-primary hover:underline">Schedule</button></span></li></>}
            <li className="flex justify-between"><span>Apr 30 T1 Personal Return</span><span><button type="button" className="text-primary hover:underline">Prepare</button></span></li>
            {member.rrspRoom > 0 && <li className="flex justify-between"><span>RRSP Deadline (for 2026)</span><span className="font-mono">{formatCurrency(member.rrspRoom)} room <button type="button" className="text-primary hover:underline">Record Contribution</button></span></li>}
          </ul>
          <p className="mt-3 text-xs italic text-muted">No installments required — balance owing under $3,000 threshold</p>
          <Link href="/family/tax" className="mt-2 inline-block text-sm text-primary hover:underline">View all tax dates →</Link>
        </div>
      </section>
    </div>
  );
}

function IncomeViewDetail({ entry, member, onClose }: { entry: IncomeLedgerEntry; member: FamilyMember; onClose: () => void }) {
  const pillLabel = getIncomeTypeLabel(entry.incomeType);
  const pillColor = getIncomeTypeColor(entry.incomeType);
  return (
    <div className="space-y-4">
      <p><span className="font-medium text-muted">Date</span> {entry.date}</p>
      <p><span className="font-medium text-muted">Type</span> <span className="rounded border-l-2 px-2 py-0.5 text-xs font-medium" style={{ borderColor: pillColor, backgroundColor: `${pillColor}20` }}>{pillLabel}</span></p>
      <p><span className="font-medium text-muted">Description</span> {entry.description}</p>
      <p><span className="font-medium text-muted">Source</span> {entry.sourceEntityName ?? entry.sourceEntityId}</p>
      <p><span className="font-medium text-muted">Gross</span> {formatCurrency(entry.grossAmount)}</p>
      <p><span className="font-medium text-muted">Taxable</span> {formatCurrency(entry.taxableAmount ?? entry.grossAmount)}</p>
      <p><span className="font-medium text-muted">Est. Tax</span> {formatCurrency(entry.estimatedTax ?? 0)}</p>
      <p><span className="font-medium text-muted">Slip</span> {entry.slipType} · {entry.slipStatus}</p>
      {entry.glEntryId && (
        <div className="rounded border border-border bg-[var(--color-background)] p-3">
          <p className="font-medium text-muted text-xs">Journal Entry</p>
          <p className="font-mono text-sm mt-1">{entry.glEntryId}</p>
          <Link href={`/family/ledger?highlight=${encodeURIComponent(entry.glEntryId)}`} className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
            View in Consolidated Ledger →
          </Link>
        </div>
      )}
      {entry.notes && <p><span className="font-medium text-muted">Notes</span> {entry.notes}</p>}
    </div>
  );
}

function IncomeEditForm({ entry, entities, onSave, onClose }: { entry: IncomeLedgerEntry; entities: { value: string; label: string }[]; onSave: (e: IncomeLedgerEntry) => void; onClose: () => void }) {
  const [form, setForm] = useState(entry);
  return (
    <div className="space-y-4">
      <div><label className="text-xs text-muted">Date</label><input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} className="mt-1 w-full rounded border border-border px-3 py-2 text-sm" /></div>
      <div><label className="text-xs text-muted">Description</label><input type="text" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="mt-1 w-full rounded border border-border px-3 py-2 text-sm" /></div>
      <div><label className="text-xs text-muted">Source Entity</label><select value={form.sourceEntityId} onChange={(e) => setForm((f) => ({ ...f, sourceEntityId: e.target.value }))} className="mt-1 w-full rounded border border-border px-3 py-2 text-sm">{entities.map((o) => <option key={o.value} value={o.value}>{o.label || o.value}</option>)}</select></div>
      <div><label className="text-xs text-muted">Gross Amount</label><input type="number" value={form.grossAmount} onChange={(e) => setForm((f) => ({ ...f, grossAmount: Number(e.target.value) || 0 }))} className="mt-1 w-full rounded border border-border px-3 py-2 text-sm" /></div>
      <div className="flex gap-2 pt-4"><button type="button" onClick={() => onSave(form)} className="rounded bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">Save Changes</button><button type="button" onClick={onClose} className="rounded border border-border px-4 py-2 text-sm">Cancel</button></div>
    </div>
  );
}

function RecordIncomeForm({
  memberId,
  memberName,
  entities,
  onSave,
  onSaveAndAddAnother,
  onClose,
}: {
  memberId: string;
  memberName: string;
  entities: { value: string; label: string }[];
  onSave: (e: IncomeLedgerEntry) => void;
  onSaveAndAddAnother: (e: IncomeLedgerEntry) => void;
  onClose: () => void;
}) {
  const [incomeType, setIncomeType] = useState<IncomeType>("employment_salary");
  const [date, setDate] = useState("2026-03-01");
  const [description, setDescription] = useState("");
  const [sourceEntityId, setSourceEntityId] = useState(entities[1]?.value ?? "");
  const [grossAmount, setGrossAmount] = useState(0);
  const nextId = `inc_${Date.now()}`;
  const handleSave = (addAnother: boolean) => {
    const entry: IncomeLedgerEntry = { id: nextId, memberId, date, incomeType, description, sourceEntityId, sourceEntityName: entities.find((e) => e.value === sourceEntityId)?.label, grossAmount, netAmount: grossAmount, taxWithheld: 0, currency: "CAD", taxYear: 2026, slipType: incomeType.startsWith("employment") ? "T4" : "T5", slipStatus: "Expected", reconciled: false };
    if (addAnother) onSaveAndAddAnother(entry); else onSave(entry);
  };
  return (
    <div className="space-y-4">
      <div><label className="text-xs text-muted">Income Type</label><select value={incomeType} onChange={(e) => setIncomeType(e.target.value as IncomeType)} className="mt-1 w-full rounded border border-border px-3 py-2 text-sm">{["employment_salary", "eligible_dividend", "interest", "capital_gain", "trust_distribution", "other_income"].map((t) => <option key={t} value={t}>{t.replace("_", " ")}</option>)}</select></div>
      <div><label className="text-xs text-muted">Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full rounded border border-border px-3 py-2 text-sm" /></div>
      <div><label className="text-xs text-muted">Description</label><input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="mt-1 w-full rounded border border-border px-3 py-2 text-sm" /></div>
      <div><label className="text-xs text-muted">Source Entity</label><select value={sourceEntityId} onChange={(e) => setSourceEntityId(e.target.value)} className="mt-1 w-full rounded border border-border px-3 py-2 text-sm">{entities.map((o) => <option key={o.value} value={o.value}>{o.label || o.value}</option>)}</select></div>
      <div><label className="text-xs text-muted">Member</label><input type="text" value={memberName} readOnly className="mt-1 w-full rounded border border-border bg-[var(--color-background)] px-3 py-2 text-sm" /></div>
      <div><label className="text-xs text-muted">Gross Amount</label><input type="number" value={grossAmount || ""} onChange={(e) => setGrossAmount(Number(e.target.value) || 0)} className="mt-1 w-full rounded border border-border px-3 py-2 text-sm" /></div>
      <div className="flex gap-2 pt-4"><button type="button" onClick={() => handleSave(false)} className="rounded bg-primary px-4 py-2 text-sm font-medium text-white">Save</button><button type="button" onClick={() => handleSave(true)} className="rounded border border-primary px-4 py-2 text-sm text-primary">Save & Add Another</button><button type="button" onClick={onClose} className="rounded border border-border px-4 py-2 text-sm">Cancel</button></div>
    </div>
  );
}

function ContributionSlideOver({ accountType, member, onSave, onClose }: { accountType: "rrsp" | "tfsa"; member: FamilyMember; onSave: () => void; onClose: () => void }) {
  const maxRoom = accountType === "rrsp" ? member.rrspRoom : member.tfsaRoom;
  const [amount, setAmount] = useState(0);
  return (
    <SlideOverPanel open onClose={onClose} title={`Record ${accountType.toUpperCase()} Contribution`}>
      <div className="space-y-4">
        <p className="text-sm text-muted">Max: {formatCurrency(maxRoom)}</p>
        <div><label className="text-xs text-muted">Amount</label><input type="number" value={amount || ""} onChange={(e) => setAmount(Number(e.target.value) || 0)} max={maxRoom} className="mt-1 w-full rounded border border-border px-3 py-2 text-sm" /></div>
        <div><label className="text-xs text-muted">Institution</label><input type="text" placeholder="e.g. RBC" className="mt-1 w-full rounded border border-border px-3 py-2 text-sm" /></div>
        <div><label className="text-xs text-muted">Date</label><input type="date" defaultValue="2026-03-01" className="mt-1 w-full rounded border border-border px-3 py-2 text-sm" /></div>
        <div className="flex gap-2 pt-4"><button type="button" onClick={onSave} className="rounded bg-primary px-4 py-2 text-sm font-medium text-white">Save Contribution</button><button type="button" onClick={onClose} className="rounded border border-border px-4 py-2 text-sm">Cancel</button></div>
      </div>
    </SlideOverPanel>
  );
}
