"use client";

import { StatusBadge } from "@/components/StatusBadge";

type TenantRow = {
  id: string;
  firmName: string;
  plan: string;
  users: number;
  clients: number;
  documents: number;
  mrr: string;
  status: "Active" | "Suspended";
};

type AuditLogEntry = {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  tenant: string;
  details: string;
};

const mockTenants: TenantRow[] = [
  {
    id: "t1",
    firmName: "Brightside CPA Group",
    plan: "Growth",
    users: 4,
    clients: 28,
    documents: 312,
    mrr: "$449",
    status: "Active",
  },
  {
    id: "t2",
    firmName: "Summit Tax & Advisory",
    plan: "Starter",
    users: 2,
    clients: 12,
    documents: 89,
    mrr: "$79",
    status: "Active",
  },
];

const mockAuditLog: AuditLogEntry[] = [
  { id: "a1", timestamp: "2 min ago", user: "Priya Menon", action: "uploaded", tenant: "Brightside Logistics", details: "Bank_Statement_Oct.pdf" },
  { id: "a2", timestamp: "14 min ago", user: "James Miller", action: "approved", tenant: "NovaTech Solutions", details: "Engagement letter" },
  { id: "a3", timestamp: "1 hour ago", user: "Amelia Chen", action: "reconciled", tenant: "Harborview Clinic", details: "September 2025" },
  { id: "a4", timestamp: "2 hours ago", user: "System", action: "agent completed", tenant: "Brightside CPA Group", details: "Document extraction: 12 files" },
  { id: "a5", timestamp: "3 hours ago", user: "Marcus Lee", action: "signed", tenant: "Evergreen Retail Co.", details: "1040 extension" },
];

export default function PlatformAdminDashboardPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
        Platform Admin
      </h1>
      <p className="mt-1 text-sm text-muted">
        Tenant overview, system health, and audit log. All data is mocked.
      </p>

      {/* 1. Top metrics row */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Tenants", value: "2", sub: "Active", key: "tenants" },
          { label: "Total Users", value: "6", sub: null, key: "users" },
          { label: "Documents Processed (MTD)", value: "47", sub: null, key: "docs" },
          { label: "Agent Tasks Run (MTD)", value: "23", sub: null, key: "tasks" },
        ].map((card) => (
          <div
            key={card.key}
            className="rounded-card border border-border bg-surface p-5 shadow-card"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {card.label}
            </p>
            <p className="mt-1 text-2xl font-semibold text-[var(--color-sidebar)]">
              {card.value}
            </p>
            {card.sub && (
              <p className="mt-0.5 text-xs text-muted">{card.sub}</p>
            )}
          </div>
        ))}
      </div>

      {/* 2. Tenants table + 3. System Health + 4. Audit log */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-8">
          {/* Tenants table */}
          <section className="rounded-card border border-border bg-surface shadow-card overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
                Tenants
              </h2>
              <p className="mt-1 text-xs text-muted">
                Firm name, plan, usage, and actions.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="sticky top-0 bg-[var(--color-background)] text-xs text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Firm Name</th>
                    <th className="px-4 py-3 font-medium">Plan</th>
                    <th className="px-4 py-3 font-medium">Users</th>
                    <th className="px-4 py-3 font-medium">Clients</th>
                    <th className="px-4 py-3 font-medium">Documents</th>
                    <th className="px-4 py-3 font-medium">MRR</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {mockTenants.map((row, idx) => (
                    <tr
                      key={row.id}
                      className={idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"}
                    >
                      <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">
                        {row.firmName}
                      </td>
                      <td className="px-4 py-3 text-muted">{row.plan}</td>
                      <td className="px-4 py-3 text-muted">{row.users}</td>
                      <td className="px-4 py-3 text-muted">{row.clients}</td>
                      <td className="px-4 py-3 text-muted">{row.documents}</td>
                      <td className="px-4 py-3 text-muted">{row.mrr}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex gap-2">
                          <button
                            type="button"
                            className="rounded-input border border-border bg-background px-2 py-1 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            className="rounded-input border border-border bg-background px-2 py-1 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="rounded-input border border-[var(--color-danger)]/50 px-2 py-1 text-xs font-medium text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10"
                          >
                            Suspend
                          </button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right column: System Health + Audit Log */}
        <div className="space-y-6">
          {/* 3. System Health Panel */}
          <section className="rounded-card border border-border bg-surface p-5 shadow-card">
            <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
              System Health
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-center justify-between gap-2">
                <span className="text-muted">API Status</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-success)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--color-success)]" aria-hidden />
                  Operational
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="text-muted">Agent Queue</span>
                <span className="font-medium text-[var(--color-sidebar)]">3 running</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="text-muted">Storage Used</span>
                <span className="font-medium text-[var(--color-sidebar)]">2.3 GB / 50 GB</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="text-muted">Last DB Backup</span>
                <span className="font-medium text-[var(--color-sidebar)]">4 minutes ago</span>
              </li>
            </ul>
          </section>

          {/* 4. Recent Audit Log */}
          <section className="rounded-card border border-border bg-surface p-5 shadow-card">
            <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
              Recent Audit Log
            </h2>
            <p className="mt-1 text-xs text-muted">Last 5 events. Mock data.</p>
            <ul className="mt-4 space-y-3">
              {mockAuditLog.map((entry) => (
                <li
                  key={entry.id}
                  className="border-b border-[var(--color-border)] pb-3 text-sm last:border-0 last:pb-0"
                >
                  <p className="text-xs text-muted">{entry.timestamp}</p>
                  <p className="mt-0.5 font-medium text-[var(--color-sidebar)]">
                    {entry.user} {entry.action}
                  </p>
                  <p className="mt-0.5 text-muted">
                    {entry.details}
                    {entry.tenant && (
                      <span> for {entry.tenant}</span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
