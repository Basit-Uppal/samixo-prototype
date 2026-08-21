"use client";

import { useState } from "react";
import Link from "next/link";
import { AIAssistantCard } from "@/components/AIAssistantCard";
import { StatusBadge } from "@/components/StatusBadge";
import { useTeam } from "@/context/TeamContext";

const TABS = ["People", "Roles"] as const;
type TabId = (typeof TABS)[number];

const ROLE_FILTERS = ["All", "Firm Owner", "Family Office Owner", "Accountant", "Client Viewer"] as const;

const PERMISSION_COLUMNS = [
  "View Clients",
  "Manage Clients",
  "Upload Documents",
  "Run Agents",
  "View Reports",
  "Generate Reports",
  "Manage Team",
  "Billing",
  "Settings",
] as const;

const PERMISSION_MATRIX: Record<string, Record<string, boolean>> = {
  FIRM_OWNER: {
    "View Clients": true,
    "Manage Clients": true,
    "Upload Documents": true,
    "Run Agents": true,
    "View Reports": true,
    "Generate Reports": true,
    "Manage Team": true,
    "Billing": true,
    "Settings": true,
  },
  ACCOUNTANT: {
    "View Clients": true,
    "Manage Clients": true,
    "Upload Documents": true,
    "Run Agents": true,
    "View Reports": true,
    "Generate Reports": true,
    "Manage Team": false,
    "Billing": false,
    "Settings": true,
  },
  CLIENT_VIEWER: {
    "View Clients": true,
    "Manage Clients": false,
    "Upload Documents": false,
    "Run Agents": false,
    "View Reports": true,
    "Generate Reports": false,
    "Manage Team": false,
    "Billing": false,
    "Settings": false,
  },
  FAMILY_OFFICE_OWNER: {
    "View Clients": true,
    "Manage Clients": true,
    "Upload Documents": true,
    "Run Agents": true,
    "View Reports": true,
    "Generate Reports": true,
    "Manage Team": true,
    "Billing": true,
    "Settings": true,
  },
};

export default function UsersPage() {
  const { users } = useTeam();
  const [activeTab, setActiveTab] = useState<TabId>("People");
  const [roleFilter, setRoleFilter] = useState<(typeof ROLE_FILTERS)[number]>("All");

  const filteredUsers =
    roleFilter === "All" ? users : users.filter((u) => u.role === roleFilter);

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      {/* AI ASSISTANT CARD */}
      <AIAssistantCard
        greeting="✨ James returns!"
        placeholder="Ask about users, roles, or team settings..."
        pills={["Users", "Billing", "Pricing", "Help"]}
      />

      {/* SECTION */}
      <div className="mt-8">
        <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
          Users & Roles
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage your team and assign permission levels
        </p>
      </div>

      {/* TABS */}
      <div className="mt-6 border-b border-border">
        <nav className="flex gap-1">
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

      {/* TAB: People */}
      {activeTab === "People" && (
        <div className="mt-6 flex gap-6">
          {/* LEFT SIDEBAR FILTER */}
          <aside className="w-48 shrink-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted mb-2">Filter by role</p>
            <ul className="space-y-0.5">
              {ROLE_FILTERS.map((filter) => (
                <li key={filter}>
                  <button
                    type="button"
                    onClick={() => setRoleFilter(filter)}
                    className={`w-full rounded-input px-3 py-2 text-left text-sm ${
                      roleFilter === filter
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-muted hover:bg-[var(--color-background)] hover:text-[var(--color-sidebar)]"
                    }`}
                  >
                    {filter}
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="min-w-0 flex-1">
            {/* TOOLBAR */}
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <input
                type="search"
                placeholder="Search"
                className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-48 placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <select className="rounded-input border border-border bg-surface px-3 py-2 text-sm w-32">
                <option value="">Status</option>
                <option>Active</option>
                <option>Inactive</option>
              </select>
              <button
                type="button"
                className="rounded-input border border-border bg-surface px-3 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
              >
                Import CSV
              </button>
              <button
                type="button"
                className="rounded-input border border-border bg-surface px-3 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
              >
                Export
              </button>
              <button
                type="button"
                className="rounded-input border border-border bg-surface px-3 py-2 text-sm text-muted hover:bg-[var(--color-background)]"
              >
                Bulk Deactivate
              </button>
              <Link
                href="/users/add"
                className="rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90"
              >
                + Add User
              </Link>
            </div>

            {/* TABLE */}
            <div className="rounded-card border border-border bg-surface shadow-card overflow-hidden">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[var(--color-background)] text-xs text-muted">
                  <tr>
                    <th className="w-10 px-4 py-3">
                      <input type="checkbox" className="rounded border-border" aria-label="Select all" />
                    </th>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Last Login</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {filteredUsers.map((user, idx) => (
                    <tr key={user.id} className={idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"}>
                      <td className="w-10 px-4 py-3">
                        <input type="checkbox" className="rounded border-border" aria-label={`Select ${user.name}`} />
                      </td>
                      <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{user.name}</td>
                      <td className="px-4 py-3 text-muted">{user.email}</td>
                      <td className="px-4 py-3 text-muted">{user.role}</td>
                      <td className="px-4 py-3 text-muted">{user.lastLogin}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={user.status as "Active" | "Inactive"} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex gap-2">
                          <button type="button" className="text-primary hover:underline text-xs font-medium">Edit</button>
                          <button type="button" className="text-muted hover:underline text-xs">
                            {user.status === "Active" ? "Deactivate" : "Activate"}
                          </button>
                          <button type="button" className="text-muted hover:underline text-xs">Reset Password</button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Roles */}
      {activeTab === "Roles" && (
        <div className="mt-6 rounded-card border border-border bg-surface shadow-card overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium w-40">Role</th>
                {PERMISSION_COLUMNS.map((col) => (
                  <th key={col} className="px-4 py-3 font-medium whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {(["FIRM_OWNER", "FAMILY_OFFICE_OWNER", "ACCOUNTANT", "CLIENT_VIEWER"] as const).map((role, idx) => (
                <tr key={role} className={idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"}>
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)] font-mono text-xs">
                    {role}
                  </td>
                  {PERMISSION_COLUMNS.map((perm) => {
                    const allowed = PERMISSION_MATRIX[role]?.[perm] ?? false;
                    return (
                      <td key={perm} className="px-4 py-3">
                        {allowed ? (
                          <span className="text-[var(--color-success)] font-medium" aria-label="Allowed">✓</span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
