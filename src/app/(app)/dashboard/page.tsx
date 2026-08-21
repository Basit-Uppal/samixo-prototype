"use client";

import { AIAssistantCard } from "@/components/AIAssistantCard";
import { DataTable } from "@/components/DataTable";
import { AgentStatusCard } from "@/components/AgentStatusCard";

type AgentActivity = {
  id: string;
  agentType: string;
  client: string;
  status: "Running" | "Completed" | "HITL required";
  confidence: number;
  hitlRequired?: boolean;
};

type ClientRow = {
  name: string;
  entity: string;
  industry: string;
  assignedTo: string;
  lastActivity: string;
  status: "On track" | "Needs review" | "At risk";
};

const agentActivities: AgentActivity[] = [
  { id: "a1", agentType: "Reconciliation Agent", client: "Brightside Logistics", status: "Completed", confidence: 94 },
  { id: "a2", agentType: "Tax Agent", client: "NovaTech Solutions", status: "HITL required", confidence: 81, hitlRequired: true },
  { id: "a3", agentType: "Documents Agent", client: "Harborview Clinic", status: "Running", confidence: 89 },
  { id: "a4", agentType: "Advisory Agent", client: "Summit Manufacturing", status: "Completed", confidence: 92 },
  { id: "a5", agentType: "Reconciliation Agent", client: "Evergreen Retail Co.", status: "Running", confidence: 88 },
];

const mockClients: ClientRow[] = [
  { name: "Brightside Logistics", entity: "LLC", industry: "Transportation", assignedTo: "James Miller", lastActivity: "Reconciliation completed · 2h ago", status: "On track" },
  { name: "NovaTech Solutions", entity: "C-Corp", industry: "SaaS", assignedTo: "Amelia Chen", lastActivity: "Tax deadline in 14 days", status: "Needs review" },
  { name: "Harborview Clinic", entity: "PC", industry: "Healthcare", assignedTo: "James Miller", lastActivity: "Documents uploaded · 4h ago", status: "On track" },
  { name: "Summit Manufacturing", entity: "S-Corp", industry: "Manufacturing", assignedTo: "Priya Rao", lastActivity: "Advisory memo drafted · yesterday", status: "On track" },
  { name: "Evergreen Retail Co.", entity: "LLC", industry: "Retail", assignedTo: "Marcus Lee", lastActivity: "Bank feeds disconnected · 1d ago", status: "At risk" },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8 text-gray-900">
      <AIAssistantCard
        greeting="✨ Good morning, James."
        placeholder="Ask WyzerLens anything..."
        pills={["Briefing", "Month-End Status", "Client Overview", "Tax Deadlines"]}
        context="Firm Owner dashboard"
      />

      <section className="mt-6 rounded-card bg-[var(--color-sidebar)] px-6 py-4 text-white shadow-card">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-8">
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--color-sidebar-text)]">Active agents</p>
              <p className="mt-1 text-lg font-semibold">4</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--color-sidebar-text)]">Decisions today</p>
              <p className="mt-1 text-lg font-semibold">127</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--color-sidebar-text)]">Autonomy rate</p>
              <p className="mt-1 text-lg font-semibold">91.3%</p>
            </div>
          </div>
          <div className="mt-2 text-xs md:mt-0">
            <span className="mr-3 rounded-full bg-[var(--color-warning)]/15 px-2 py-1 font-medium text-[var(--color-warning)]">1 urgent HITL ⚠</span>
            <span className="mr-3 text-[var(--color-sidebar-text)]">2 pending</span>
            <span className="text-[var(--color-sidebar-text)]">Last activity 43s ago</span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {["Reconciliation", "Tax", "Documents", "Advisory", "All"].map((label, idx) => (
            <button
              key={label}
              type="button"
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                idx === 4 ? "bg-white text-[var(--color-sidebar)]" : "border border-[var(--color-sidebar-text)] text-[var(--color-sidebar-text)] hover:bg-white/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)]">
        <section className="rounded-card border border-border bg-surface shadow-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Since yesterday</h2>
            <button type="button" className="text-xs text-muted hover:text-[var(--color-sidebar)]">Collapse</button>
          </div>
          <div className="mt-4 space-y-3 text-sm">
            <ul className="space-y-1">
              <li className="text-muted">· 3 new documents uploaded by clients <span className="text-xs text-muted">(2)</span></li>
              <li className="text-muted">· Reconciliation completed: <span className="font-medium text-[var(--color-sidebar)]">Brightside Logistics</span> <button type="button" className="text-primary text-xs font-medium hover:underline">Review</button></li>
              <li className="text-muted">· Tax deadline approaching: <span className="font-medium text-[var(--color-sidebar)]">NovaTech Solutions</span> — 14 days <span className="font-semibold text-[var(--color-warning)]">!</span></li>
            </ul>
            <div className="pt-3">
              <p className="mb-2 text-xs uppercase tracking-wide text-muted">Today I&apos;d suggest:</p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center justify-between gap-2">
                  <span>→ Review Brightside reconciliation <span className="text-xs text-muted">(94% confidence)</span></span>
                  <button type="button" className="rounded-input bg-primary px-3 py-1.5 text-xs font-medium text-white hover:opacity-90">Review</button>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>→ Approve NovaTech engagement letter</span>
                  <button type="button" className="rounded-input bg-[var(--color-secondary)] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90">Approve</button>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <button type="button" className="rounded-input border border-border bg-background px-3 py-1.5 font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">Walk me through</button>
            <button type="button" className="rounded-input border border-border bg-surface px-3 py-1.5 font-medium text-muted hover:bg-[var(--color-background)]">Dismiss</button>
            <button type="button" className="rounded-input border border-border bg-surface px-3 py-1.5 font-medium text-muted hover:bg-[var(--color-background)]">Remind later</button>
          </div>
        </section>

        <section className="rounded-card border border-border bg-surface shadow-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Agent activity</h2>
            <span className="text-xs text-muted">Live stream</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {agentActivities.map((item) => (
              <AgentStatusCard
                key={item.id}
                agentType={item.agentType}
                clientName={item.client}
                status={item.status}
                confidencePercent={item.confidence}
                hitlRequired={item.hitlRequired}
                onView={() => {}}
                onWhy={() => {}}
              />
            ))}
          </div>
        </section>
      </div>

      <section className="mt-8 rounded-card border border-border bg-surface shadow-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">Client overview</h2>
            <p className="mt-1 text-xs text-muted">Key clients for your firm. Data is mocked for this prototype.</p>
          </div>
          <button type="button" className="rounded-input border border-border bg-background px-3 py-1.5 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">View all clients</button>
        </div>
        <DataTable<ClientRow>
          columns={[
            { key: "name", label: "Client Name", sortable: true, render: (r) => <span className="font-medium text-[var(--color-sidebar)]">{r.name}</span> },
            { key: "entity", label: "Entity", sortable: true },
            { key: "industry", label: "Industry", sortable: true },
            { key: "assignedTo", label: "Assigned To", sortable: true },
            { key: "lastActivity", label: "Last Activity" },
            { key: "status", label: "Status", sortable: true },
          ]}
          data={mockClients}
          keyField="name"
          statusKey="status"
          pageSize={10}
          onView={() => {}}
        />
      </section>
    </div>
  );
}
