"use client";

import { useState } from "react";
import Link from "next/link";
import { AIAssistantCard } from "@/components/AIAssistantCard";

const SETTINGS_SECTIONS = [
  { id: "general", label: "General Settings", href: null },
  { id: "users", label: "Users & Roles", href: "/users" },
  { id: "integrations", label: "Integrations", href: null },
  { id: "billing", label: "Billing", href: null },
  { id: "notifications", label: "Notifications", href: null },
  { id: "security", label: "Security & Audit", href: null },
] as const;

type SectionId = (typeof SETTINGS_SECTIONS)[number]["id"];

const INTEGRATIONS = [
  { id: "qb", name: "QuickBooks Online", description: "Sync chart of accounts, transactions, and journal entries.", connected: true },
  { id: "xero", name: "Xero", description: "Connect Xero accounting for automatic sync.", connected: false },
  { id: "plaid", name: "Plaid (Bank Feeds)", description: "Bank and credit card feeds for reconciliation.", connected: true },
  { id: "stripe", name: "Stripe", description: "Payment and revenue data.", connected: false },
  { id: "gusto", name: "Gusto (Payroll)", description: "Payroll and employee data.", connected: false },
  { id: "docusign", name: "DocuSign", description: "E-signatures for engagement letters and forms.", connected: false },
];

const MOCK_INVOICES = [
  { id: "inv1", date: "Oct 1, 2024", amount: "$149.00", status: "Paid" },
  { id: "inv2", date: "Sep 1, 2024", amount: "$149.00", status: "Paid" },
  { id: "inv3", date: "Aug 1, 2024", amount: "$149.00", status: "Paid" },
];

const MOCK_AUDIT_LOG = [
  { id: "a1", timestamp: "Oct 28, 2024 9:15 AM", user: "James Miller", action: "Signed in", ip: "192.168.1.10" },
  { id: "a2", timestamp: "Oct 28, 2024 8:42 AM", user: "Amelia Chen", action: "Updated client Brightside Logistics", ip: "192.168.1.12" },
  { id: "a3", timestamp: "Oct 27, 2024 4:20 PM", user: "Priya Rao", action: "Exported report", ip: "192.168.1.11" },
  { id: "a4", timestamp: "Oct 27, 2024 2:00 PM", user: "James Miller", action: "Added user Marcus Lee", ip: "192.168.1.10" },
  { id: "a5", timestamp: "Oct 26, 2024 11:30 AM", user: "Amelia Chen", action: "Connected QuickBooks", ip: "192.168.1.12" },
  { id: "a6", timestamp: "Oct 26, 2024 10:00 AM", user: "James Miller", action: "Changed firm profile", ip: "192.168.1.10" },
  { id: "a7", timestamp: "Oct 25, 2024 3:45 PM", user: "Priya Rao", action: "Signed in", ip: "192.168.1.11" },
  { id: "a8", timestamp: "Oct 25, 2024 9:00 AM", user: "James Miller", action: "Enabled 2FA", ip: "192.168.1.10" },
  { id: "a9", timestamp: "Oct 24, 2024 5:20 PM", user: "Amelia Chen", action: "Downloaded invoice", ip: "192.168.1.12" },
  { id: "a10", timestamp: "Oct 24, 2024 1:00 PM", user: "James Miller", action: "Updated billing plan", ip: "192.168.1.10" },
];

const AI_CARD_BY_SECTION: Record<SectionId, { greeting: string; pills: string[] }> = {
  general: { greeting: "✨ General settings", pills: ["Profile", "Defaults", "Timezone", "Fiscal year"] },
  users: { greeting: "✨ Users & roles", pills: ["Invite", "Roles", "Permissions"] },
  integrations: { greeting: "✨ Integrations", pills: ["QuickBooks", "Xero", "Plaid", "Connect"] },
  billing: { greeting: "✨ Billing", pills: ["Plan", "Usage", "Invoices", "Upgrade"] },
  notifications: { greeting: "✨ Notifications", pills: ["Email", "Alerts", "Digest"] },
  security: { greeting: "✨ Security & audit", pills: ["2FA", "SSO", "Audit log"] },
};

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState<SectionId>("general");
  const [twoFaEnabled, setTwoFaEnabled] = useState(true);
  const [ssoEnabled, setSsoEnabled] = useState(false);

  const cardConfig = AI_CARD_BY_SECTION[activeSection];

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="flex gap-8">
        {/* LEFT NAV — Settings sidebar */}
        <aside className="w-52 shrink-0">
          <nav className="rounded-card border border-border bg-surface p-2 shadow-card">
            {SETTINGS_SECTIONS.map((item) =>
              item.href ? (
                <Link
                  key={item.id}
                  href={item.href}
                  className="block rounded-input px-3 py-2.5 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`block w-full rounded-input px-3 py-2.5 text-left text-sm font-medium ${
                    activeSection === item.id
                      ? "bg-primary/10 text-primary"
                      : "text-muted hover:bg-[var(--color-background)] hover:text-[var(--color-sidebar)]"
                  }`}
                >
                  {item.label}
                </button>
              )
            )}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          {/* AI ASSISTANT CARD */}
          <AIAssistantCard
            greeting={cardConfig.greeting}
            placeholder="Ask about this section..."
            pills={cardConfig.pills}
          />

          {/* GENERAL SETTINGS */}
          {activeSection === "general" && (
            <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-6">
                General Settings
              </h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-muted mb-3">Profile</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-muted mb-1">Firm Name</label>
                      <input type="text" defaultValue="Hartwell CPA" className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted mb-1">Contact Email</label>
                      <input type="email" defaultValue="contact@hartwellcpa.com" className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted mb-1">Phone</label>
                      <input type="tel" defaultValue="+1 (555) 123-4567" className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted mb-1">Logo</label>
                      <div className="flex h-10 items-center rounded-input border border-dashed border-border bg-[var(--color-background)] px-3 text-sm text-muted">
                        Logo upload (placeholder)
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">Default Model</label>
                    <select className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                      <option>Orchestrator</option>
                      <option>GPT-4o</option>
                      <option>Claude Sonnet</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">Timezone</label>
                    <select className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                      <option>America/New_York (ET)</option>
                      <option>America/Chicago (CT)</option>
                      <option>America/Denver (MT)</option>
                      <option>America/Los_Angeles (PT)</option>
                      <option>UTC</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">Fiscal Year End</label>
                    <select className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                      <option>December (12/31)</option>
                      <option>June (6/30)</option>
                      <option>March (3/31)</option>
                      <option>September (9/30)</option>
                    </select>
                  </div>
                </div>
                <button type="button" className="rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90">
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {/* INTEGRATIONS */}
          {activeSection === "integrations" && (
            <div className="mt-8">
              <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">
                Integrations
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {INTEGRATIONS.map((int) => (
                  <div key={int.id} className="rounded-card border border-border bg-surface p-5 shadow-card">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-background)] text-muted text-sm font-medium">
                      {int.name.slice(0, 2)}
                    </div>
                    <h3 className="mt-3 font-medium text-[var(--color-sidebar)]">{int.name}</h3>
                    <p className="mt-1 text-xs text-muted">{int.description}</p>
                    <div className="mt-4">
                      {int.connected ? (
                        <span className="inline-flex items-center gap-1 rounded-input bg-[var(--color-success)]/10 px-3 py-1.5 text-xs font-medium text-[var(--color-success)]">
                          Connected ✓
                        </span>
                      ) : (
                        <button type="button" className="rounded-input border border-border bg-background px-3 py-1.5 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">
                          Connect
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BILLING */}
          {activeSection === "billing" && (
            <div className="mt-8 space-y-6">
              <div className="rounded-card border border-border bg-surface p-6 shadow-card">
                <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">
                  Billing
                </h2>
                <p className="text-sm text-muted">
                  Current plan: <strong className="text-[var(--color-sidebar)]">Growth Plan</strong> — $149/month
                </p>
                <div className="mt-4 flex flex-wrap gap-6 text-sm text-muted">
                  <span>4/10 users</span>
                  <span>12/50 clients</span>
                  <span>2.3 GB / 20 GB storage</span>
                </div>
                <button type="button" className="mt-4 rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90">
                  Upgrade Plan
                </button>
              </div>
              <div className="rounded-card border border-border bg-surface overflow-hidden shadow-card">
                <h3 className="px-6 py-4 font-medium text-[var(--color-sidebar)] border-b border-border">
                  Invoice history
                </h3>
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-[var(--color-background)] text-xs text-muted">
                    <tr>
                      <th className="px-6 py-3 font-medium">Date</th>
                      <th className="px-6 py-3 font-medium">Amount</th>
                      <th className="px-6 py-3 font-medium">Status</th>
                      <th className="px-6 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {MOCK_INVOICES.map((row) => (
                      <tr key={row.id} className="bg-surface">
                        <td className="px-6 py-3 text-muted">{row.date}</td>
                        <td className="px-6 py-3 font-mono text-xs">{row.amount}</td>
                        <td className="px-6 py-3 text-muted">{row.status}</td>
                        <td className="px-6 py-3 text-right">
                          <button type="button" className="text-primary hover:underline text-xs font-medium">Download</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeSection === "notifications" && (
            <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">
                Notifications
              </h2>
              <p className="text-sm text-muted">
                Configure email alerts, digest frequency, and in-app notifications. (Placeholder — to be expanded.)
              </p>
            </div>
          )}

          {/* SECURITY & AUDIT */}
          {activeSection === "security" && (
            <div className="mt-8 space-y-6">
              <div className="rounded-card border border-border bg-surface p-6 shadow-card">
                <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">
                  Security & Audit
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-[var(--color-sidebar)]">Two-Factor Authentication (2FA)</p>
                      <p className="text-xs text-muted">Require a second factor when signing in.</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={twoFaEnabled}
                      onClick={() => setTwoFaEnabled(!twoFaEnabled)}
                      className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
                        twoFaEnabled ? "bg-primary border-primary" : "bg-[var(--color-border)] border-border"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                          twoFaEnabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-4">
                    <div>
                      <p className="font-medium text-[var(--color-sidebar)]">SSO (Single Sign-On)</p>
                      <p className="text-xs text-muted">Sign in with your identity provider.</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={ssoEnabled}
                      onClick={() => setSsoEnabled(!ssoEnabled)}
                      className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
                        ssoEnabled ? "bg-primary border-primary" : "bg-[var(--color-border)] border-border"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                          ssoEnabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
              <div className="rounded-card border border-border bg-surface overflow-hidden shadow-card">
                <h3 className="px-6 py-4 font-medium text-[var(--color-sidebar)] border-b border-border">
                  Audit Log (last 10 events)
                </h3>
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-[var(--color-background)] text-xs text-muted">
                    <tr>
                      <th className="px-6 py-3 font-medium">Timestamp</th>
                      <th className="px-6 py-3 font-medium">User</th>
                      <th className="px-6 py-3 font-medium">Action</th>
                      <th className="px-6 py-3 font-medium">IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {MOCK_AUDIT_LOG.map((row) => (
                      <tr key={row.id} className="bg-surface">
                        <td className="px-6 py-3 text-muted">{row.timestamp}</td>
                        <td className="px-6 py-3 font-medium text-[var(--color-sidebar)]">{row.user}</td>
                        <td className="px-6 py-3 text-muted">{row.action}</td>
                        <td className="px-6 py-3 font-mono text-xs text-muted">{row.ip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
