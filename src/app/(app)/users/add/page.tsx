"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import { useTeam } from "@/context/TeamContext";
import { useChatFormFill } from "@/context/ChatContext";

const ROLES = ["Firm Owner", "Family Office Owner", "Accountant", "Client Viewer"] as const;
const STATUSES = ["Active", "Inactive"] as const;

/** Simulate NLP parsing: return mock parsed fields for demo. */
function mockParseUserFromMessage(message: string): { name: string; email: string; role: string; status: string } {
  const trimmed = message.trim();
  if (!trimmed) return { name: "", email: "", role: "", status: "Active" };
  // Hardcoded mock response for prototype (e.g. "Add Sarah Kim, sarah@hartwell.com as Accountant, active")
  const lower = trimmed.toLowerCase();
  const hasAccountant = lower.includes("accountant");
  const hasClientViewer = lower.includes("client viewer");
  const hasFirmOwner = lower.includes("firm owner");
  const hasFamilyOffice = lower.includes("family office");
  const hasInactive = lower.includes("inactive");
  let name = "Sarah Kim";
  let email = "sarah@hartwell.com";
  const emailMatch = trimmed.match(/\S+@\S+\.\S+/);
  if (emailMatch) email = emailMatch[0];
  const namePart = trimmed.split(/,|@/)[0]?.replace(/^add\s+/i, "").trim();
  if (namePart && !namePart.includes("@")) name = namePart;
  const role = hasFirmOwner ? "Firm Owner" : hasFamilyOffice ? "Family Office Owner" : hasClientViewer ? "Client Viewer" : hasAccountant ? "Accountant" : "Accountant";
  const status = hasInactive ? "Inactive" : "Active";
  return { name, email, role, status };
}

export default function AddUserPage() {
  const router = useRouter();
  const { show } = useToast();
  const { addUser } = useTeam();
  const { formFill, clearFormFill } = useChatFormFill();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("Active");
  const [chatInput, setChatInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (formFill && typeof formFill.name === "string" && typeof formFill.email === "string") {
      setName(String(formFill.name));
      setEmail(String(formFill.email));
      if (typeof formFill.role === "string") setRole(formFill.role);
      if (typeof formFill.status === "string") setStatus(formFill.status);
      clearFormFill();
    }
  }, [formFill, clearFormFill]);

  const handleQuickAddRole = useCallback((r: string) => {
    setRole(r);
  }, []);

  const handleSendChat = useCallback(() => {
    if (!chatInput.trim()) return;
    setIsSending(true);
    // Simulate API delay for "NLP" parsing
    setTimeout(() => {
      const parsed = mockParseUserFromMessage(chatInput);
      setName(parsed.name);
      setEmail(parsed.email);
      setRole(parsed.role);
      setStatus(parsed.status);
      setChatInput("");
      setIsSending(false);
    }, 600);
  }, [chatInput]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !role) return;
    setIsSubmitting(true);
    addUser({ name: name.trim(), email: email.trim(), role, status });
    setTimeout(() => {
      setIsSubmitting(false);
      show("success", "User added successfully");
      router.push("/users");
    }, 400);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <div className="mb-6">
        <Link
          href="/users"
          className="text-sm text-muted hover:text-[var(--color-sidebar)]"
        >
          ← Back to Users & Roles
        </Link>
      </div>

      <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
        Add User
      </h1>
      <p className="mt-1 text-sm text-muted">
        Add a team member and assign a role.
      </p>

      {/* Split panel: 55/45 as per design system */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[55%_1fr]">
        {/* LEFT PANEL — Form card */}
        <div className="rounded-card border border-border bg-surface p-6 shadow-card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="add-user-name" className="block text-xs font-medium text-muted mb-1">
                Name
              </label>
              <input
                id="add-user-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Full name"
              />
            </div>
            <div>
              <label htmlFor="add-user-email" className="block text-xs font-medium text-muted mb-1">
                Email
              </label>
              <input
                id="add-user-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="email@example.com"
              />
            </div>
            <div>
              <label htmlFor="add-user-role" className="block text-xs font-medium text-muted mb-1">
                Role
              </label>
              <select
                id="add-user-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select role</option>
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="add-user-status" className="block text-xs font-medium text-muted mb-1">
                Status
              </label>
              <select
                id="add-user-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-muted">
                Inactive users cannot sign in until activated.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <Link
                href="/users"
                className="rounded-input border border-border bg-surface px-4 py-2 text-sm font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting || !name.trim() || !email.trim() || !role}
                className="rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                {isSubmitting ? "Adding…" : "Add User"}
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT PANEL — AI assistant card */}
        <div className="rounded-card border border-border bg-surface p-6 shadow-card">
          <p className="text-sm text-muted leading-relaxed">
            Describe the team member you want to add and I&apos;ll fill the form. Try: &quot;Add Sarah Kim,
            sarah@hartwell.com as Accountant, active&quot; or answer step by step.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleQuickAddRole(r)}
                className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
              >
                Add as {r}
              </button>
            ))}
          </div>
          <div className="mt-5 flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
              placeholder="Name, email, role..."
              className="flex-1 rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
              disabled={isSending}
            />
            <button
              type="button"
              onClick={handleSendChat}
              disabled={isSending || !chatInput.trim()}
              className="rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
            >
              {isSending ? "…" : "Send"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
