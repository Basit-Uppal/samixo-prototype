"use client";

import { useState, useCallback } from "react";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/Toast";

const MOCK_CLIENTS = [
  { id: "c1", name: "Brightside Logistics LLC" },
  { id: "c2", name: "NovaTech Solutions" },
  { id: "c3", name: "Harborview Clinic" },
  { id: "c4", name: "Summit Manufacturing" },
  { id: "c5", name: "Evergreen Retail Co." },
];

const AGENT_TYPES = [
  "Reconciliation Agent",
  "Tax Prep Agent",
  "Advisory Report Agent",
  "Document Extraction Agent",
  "CoA Mapping Agent",
];

const MOCK_HITL = [
  { id: "hitl1", client: "Brightside Logistics LLC", agentType: "Document Extraction Agent", decision: "Invoice line 4 amount ($2,340) differs from OCR. Confirm or correct." },
  { id: "hitl2", client: "NovaTech Solutions", agentType: "Reconciliation Agent", decision: "One unreconciled wire ($4,200) — match to vendor or flag as exception?" },
];

const MOCK_ACTIVE_INITIAL = [
  { id: "act1", agentName: "Document Extraction Agent", client: "Harborview Clinic", progress: 65, steps: "3/5", elapsed: "2m 14s" },
  { id: "act2", agentName: "Reconciliation Agent", client: "Summit Manufacturing", progress: 28, steps: "1/4", elapsed: "0m 45s" },
];

const MOCK_COMPLETED = [
  { id: "run1", agent: "Reconciliation Agent", client: "Brightside Logistics LLC", started: "Oct 28, 9:00 AM", completed: "Oct 28, 9:12 AM", duration: "12m", steps: "4/4", autonomy: "98%", outcome: "Completed" },
  { id: "run2", agent: "Document Extraction Agent", client: "Brightside Logistics LLC", started: "Oct 28, 8:42 AM", completed: "Oct 28, 8:58 AM", duration: "16m", steps: "5/5", autonomy: "87%", outcome: "Needs Review" },
  { id: "run3", agent: "Tax Prep Agent", client: "NovaTech Solutions", started: "Oct 27, 4:00 PM", completed: "Oct 27, 4:35 PM", duration: "35m", steps: "6/6", autonomy: "100%", outcome: "Completed" },
  { id: "run4", agent: "CoA Mapping Agent", client: "Evergreen Retail Co.", started: "Oct 26, 11:00 AM", completed: "Oct 26, 11:22 AM", duration: "22m", steps: "3/3", autonomy: "100%", outcome: "Completed" },
  { id: "run5", agent: "Advisory Report Agent", client: "Harborview Clinic", started: "Oct 25, 2:30 PM", completed: "Oct 25, 2:48 PM", duration: "18m", steps: "2/2", autonomy: "95%", outcome: "Completed" },
];

type ActiveAgent = { id: string; agentName: string; client: string; progress: number; steps: string; elapsed: string };

export default function AgentTasksPage() {
  const { show } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeAgents, setActiveAgents] = useState<ActiveAgent[]>(MOCK_ACTIVE_INITIAL);
  const [formClient, setFormClient] = useState("");
  const [formAgentType, setFormAgentType] = useState("");
  const [formDateRange, setFormDateRange] = useState("");
  const [formNotes, setFormNotes] = useState("");

  const launchAgent = useCallback(() => {
    if (!formClient || !formAgentType) return;
    const clientName = MOCK_CLIENTS.find((c) => c.id === formClient)?.name ?? formClient;
    const newAgent: ActiveAgent = {
      id: `new-${Date.now()}`,
      agentName: formAgentType,
      client: clientName,
      progress: 0,
      steps: "0/5",
      elapsed: "0m 0s",
    };
    setActiveAgents((prev) => [...prev, newAgent]);
    setModalOpen(false);
    setFormClient("");
    setFormAgentType("");
    setFormDateRange("");
    setFormNotes("");
    show("success", "Agent queued successfully");
  }, [formClient, formAgentType, show]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setFormClient("");
    setFormAgentType("");
    setFormDateRange("");
    setFormNotes("");
  }, []);

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
            Agent Tasks
          </h1>
          <p className="mt-1 text-sm text-muted">
            Autonomous agent runs and HITL review queue
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="shrink-0 rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Run New Agent Task
        </button>
      </div>

      {/* HITL REVIEW QUEUE */}
      <div className="mt-8 rounded-card border border-[var(--color-warning)]/30 bg-[var(--color-warning)]/5 p-5 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] flex items-center gap-2">
          <span>⚠</span> Awaiting Your Review (2)
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {MOCK_HITL.map((item) => (
            <div
              key={item.id}
              className="rounded-card border border-border bg-surface p-4 shadow-card"
            >
              <p className="font-medium text-[var(--color-sidebar)]">{item.client}</p>
              <p className="mt-0.5 text-sm text-muted">{item.agentType}</p>
              <p className="mt-2 text-sm text-[var(--color-sidebar)]">{item.decision}</p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  className="rounded-input bg-[var(--color-warning)] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
                >
                  Review & Approve
                </button>
                <button
                  type="button"
                  className="rounded-input px-3 py-1.5 text-sm font-medium text-muted hover:bg-[var(--color-background)] hover:text-[var(--color-sidebar)]"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ACTIVE AGENTS */}
      <div className="mt-8 rounded-card border border-[var(--color-secondary)]/30 bg-[var(--color-secondary)]/5 p-5 shadow-card">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--color-secondary)] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--color-secondary)]" />
          </span>
          Currently Running ({activeAgents.length})
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {activeAgents.map((agent) => (
            <div
              key={agent.id}
              className="rounded-card border border-border bg-surface p-4 shadow-card"
            >
              <p className="font-medium text-[var(--color-sidebar)]">{agent.agentName}</p>
              <p className="mt-0.5 text-sm text-muted">{agent.client}</p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--color-border)]">
                <div
                  className="h-full rounded-full bg-[var(--color-secondary)] transition-all"
                  style={{ width: `${agent.progress}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-muted">
                <span>Steps {agent.steps}</span>
                <span>Elapsed {agent.elapsed}</span>
              </div>
              <button
                type="button"
                className="mt-3 rounded-input border border-border bg-background px-3 py-1.5 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
              >
                View Live Log
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* COMPLETED TASKS TABLE */}
      <div className="mt-8">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">
          Completed Tasks
        </h2>
        <div className="rounded-card border border-border bg-surface shadow-card overflow-hidden">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-background)] text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Agent</th>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Started</th>
                <th className="px-4 py-3 font-medium">Completed</th>
                <th className="px-4 py-3 font-medium">Duration</th>
                <th className="px-4 py-3 font-medium">Steps</th>
                <th className="px-4 py-3 font-medium">Autonomy</th>
                <th className="px-4 py-3 font-medium">Outcome</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {MOCK_COMPLETED.map((run, idx) => (
                <tr key={run.id} className={idx % 2 === 1 ? "bg-[#FAFAF8]" : "bg-surface"}>
                  <td className="px-4 py-3 font-medium text-[var(--color-sidebar)]">{run.agent}</td>
                  <td className="px-4 py-3 text-muted">{run.client}</td>
                  <td className="px-4 py-3 text-muted">{run.started}</td>
                  <td className="px-4 py-3 text-muted">{run.completed}</td>
                  <td className="px-4 py-3 font-mono text-xs">{run.duration}</td>
                  <td className="px-4 py-3 font-mono text-xs">{run.steps}</td>
                  <td className="px-4 py-3 font-mono text-xs">{run.autonomy}</td>
                  <td className="px-4 py-3">{run.outcome}</td>
                  <td className="px-4 py-3 text-right">
                    <span className="inline-flex gap-1">
                      <button type="button" className="rounded-input border border-border bg-background px-2 py-1 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]">View Report</button>
                      <button type="button" className="rounded-input border border-border bg-background px-2 py-1 text-xs text-muted hover:bg-[var(--color-background)]">Re-run</button>
                      <button type="button" className="rounded-input border border-border bg-background px-2 py-1 text-xs text-muted hover:bg-[var(--color-background)]">Archive</button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RUN NEW AGENT TASK MODAL */}
      <Modal open={modalOpen} onClose={closeModal} title="Run New Agent Task" size="lg">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Select Client</label>
            <select
              value={formClient}
              onChange={(e) => setFormClient(e.target.value)}
              className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select client</option>
              {MOCK_CLIENTS.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Select Agent Type</label>
            <select
              value={formAgentType}
              onChange={(e) => setFormAgentType(e.target.value)}
              className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select agent type</option>
              {AGENT_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Date Range (for reconciliation/ledger agents)</label>
            <input
              type="text"
              value={formDateRange}
              onChange={(e) => setFormDateRange(e.target.value)}
              placeholder="e.g. Oct 1 – Oct 31, 2024"
              className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Notes / Instructions</label>
            <textarea
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Optional instructions for the agent..."
              rows={3}
              className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-input border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={launchAgent}
              disabled={!formClient || !formAgentType}
              className="rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
            >
              Launch Agent
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
