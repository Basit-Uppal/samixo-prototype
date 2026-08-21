"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useChatFormFill } from "@/context/ChatContext";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  action?: { type: "navigate"; path: string; label: string };
};

function parseAddUserMessage(text: string): { name: string; email: string; role: string; status: string } | null {
  const trimmed = text.trim().toLowerCase();
  if (!trimmed || (!trimmed.includes("add") && !trimmed.includes("user") && !trimmed.includes("@"))) return null;
  const emailMatch = text.match(/\S+@\S+\.\S+/);
  const email = emailMatch ? emailMatch[0] : "newuser@example.com";
  let name = "New User";
  const namePart = text.split(/,|@/)[0]?.replace(/^add\s+/i, "").trim();
  if (namePart && namePart.length > 1 && !namePart.includes("@")) name = namePart;
  const hasAccountant = trimmed.includes("accountant");
  const hasClientViewer = trimmed.includes("client viewer");
  const hasFirmOwner = trimmed.includes("firm owner");
  const role = hasFirmOwner ? "Firm Owner" : hasClientViewer ? "Client Viewer" : "Accountant";
  const status = trimmed.includes("inactive") ? "Inactive" : "Active";
  return { name, email, role, status };
}

function getContextualReply(
  pathname: string,
  userMessage: string,
  setFormFill: (d: Record<string, unknown> | null) => void
): { content: string; formFill?: Record<string, unknown>; action?: { type: "navigate"; path: string; label: string } } {
  const lower = userMessage.trim().toLowerCase();

  // Add User page: parse and fill form
  if (pathname?.includes("/users/add")) {
    const parsed = parseAddUserMessage(userMessage);
    if (parsed) {
      setFormFill(parsed);
      return {
        content: `I've filled the form with ${parsed.name}, ${parsed.email}, role ${parsed.role}. Review and click "Add User" when ready.`,
      };
    }
    return {
      content: "Tell me the person to add—e.g. \"Add Sarah Kim, sarah@hartwell.com as Accountant\" and I'll fill the form.",
    };
  }

  // Navigate intents from any page
  if (lower.includes("add user") || lower.includes("add a user") || lower.includes("invite user")) {
    return {
      content: "I'll take you to Add User. You can describe the person there and I'll fill the form.",
      action: { type: "navigate", path: "/users/add", label: "Open Add User" },
    };
  }
  if (lower.includes("go to clients") || lower.includes("clients page") || lower.includes("view clients")) {
    return { content: "Opening Clients.", action: { type: "navigate", path: "/clients", label: "Go to Clients" } };
  }
  if (lower.includes("go to documents") || lower.includes("documents") || lower.includes("upload")) {
    return { content: "Opening Documents. You can upload or filter there.", action: { type: "navigate", path: "/documents", label: "Go to Documents" } };
  }
  if (lower.includes("dashboard") || lower.includes("home")) {
    return { content: "Taking you to the dashboard.", action: { type: "navigate", path: "/dashboard", label: "Go to Dashboard" } };
  }
  if (lower.includes("settings") || lower.includes("general settings") || lower.includes("billing")) {
    return { content: "Opening Settings.", action: { type: "navigate", path: "/settings", label: "Go to Settings" } };
  }
  if (lower.includes("team") || lower.includes("users and roles") || lower.includes("users & roles")) {
    return { content: "Opening Users & Roles.", action: { type: "navigate", path: "/users", label: "Go to Team" } };
  }
  if (lower.includes("agent") || lower.includes("run agent") || lower.includes("agent tasks")) {
    return { content: "Opening Agent Tasks. You can run a new agent or review the queue.", action: { type: "navigate", path: "/agent-tasks", label: "Go to Agent Tasks" } };
  }

  // Default contextual hints by path
  if (pathname?.includes("/clients"))
    return { content: "You can say \"Add a client\" to add one, or \"Go to dashboard\" to go back. How can I help?" };
  if (pathname?.includes("/documents"))
    return { content: "Say \"Upload a document for [client name]\" or \"Go to Clients\". I can also take you to any screen—just ask." };
  if (pathname?.includes("/dashboard"))
    return { content: "You can say \"Add a user\", \"Go to documents\", \"Go to clients\", or \"Open settings\". What would you like to do?" };
  if (pathname?.includes("/settings"))
    return { content: "I can take you to Users & Roles, Documents, or Dashboard. Or ask about billing, integrations, or security." };
  if (pathname?.includes("/portal"))
    return { content: "This is your client portal. You can ask to view documents, reports, or send a message to your accountant." };

  return {
    content: "You can complete flows by chatting from any screen—e.g. \"Add a user\", \"Go to documents\", \"Open Add User form\". What do you need?",
  };
}

const QUICK_CHIPS: Record<string, string[]> = {
  default: ["Add a user", "Go to documents", "Go to dashboard", "Open settings"],
  "/users/add": ["Add Sarah Kim, sarah@hartwell.com as Accountant", "Add as Firm Owner", "Add as Client Viewer"],
  "/clients": ["Add a client", "Go to documents", "Go to dashboard"],
  "/documents": ["Upload for Brightside", "Go to clients", "Go to dashboard"],
  "/dashboard": ["Add a user", "Go to clients", "Go to agent tasks"],
  "/settings": ["Go to Users & Roles", "Go to billing", "Go to dashboard"],
  "/agent-tasks": ["Run new agent", "Go to dashboard", "Go to clients"],
};

function getChipsForPath(pathname: string): string[] {
  if (pathname?.includes("/users/add")) return QUICK_CHIPS["/users/add"];
  if (pathname?.includes("/clients")) return QUICK_CHIPS["/clients"];
  if (pathname?.includes("/documents")) return QUICK_CHIPS["/documents"];
  if (pathname?.includes("/dashboard")) return QUICK_CHIPS["/dashboard"];
  if (pathname?.includes("/settings")) return QUICK_CHIPS["/settings"];
  if (pathname?.includes("/agent-tasks")) return QUICK_CHIPS["/agent-tasks"];
  return QUICK_CHIPS.default;
}

export function FloatingChat() {
  const pathname = usePathname();
  const router = useRouter();
  const { setFormFill } = useChatFormFill();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isThinking]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsThinking(true);

    setTimeout(() => {
      const { content, formFill, action } = getContextualReply(pathname ?? "", trimmed, setFormFill);
      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content,
        action,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsThinking(false);
      if (action?.type === "navigate") router.push(action.path);
    }, 700);
  };

  const chips = getChipsForPath(pathname ?? "");

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        aria-label={open ? "Close chat" : "Open chat"}
      >
        {open ? "×" : "💬"}
      </button>

      {open && (
        <div
          className="fixed bottom-24 right-6 z-40 flex w-full max-w-sm flex-col rounded-card border border-border bg-surface shadow-card"
          style={{ height: "min(480px, 70vh)" }}
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="font-medium text-[var(--color-sidebar)]">Complete flows via chat</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-1 text-muted hover:bg-[var(--color-background)]"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <p className="text-sm text-muted">
                Ask to add a user, go to a screen, or describe what you need. I'll help without forms when possible.
              </p>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                    m.role === "user"
                      ? "bg-primary text-white"
                      : "bg-[var(--color-background)] text-[var(--color-sidebar)]"
                  }`}
                >
                  <p>{m.content}</p>
                  {m.action && (
                    <button
                      type="button"
                      onClick={() => {
                        router.push(m.action!.path);
                        setOpen(false);
                      }}
                      className="mt-2 block rounded border border-current px-2 py-1 text-xs font-medium hover:opacity-90"
                    >
                      {m.action.label}
                    </button>
                  )}
                </div>
              </div>
            ))}
            {isThinking && (
              <div className="flex justify-start">
                <div className="rounded-lg bg-[var(--color-background)] px-3 py-2 text-sm text-muted">
                  …
                </div>
              </div>
            )}
          </div>

          {chips.length > 0 && messages.length === 0 && (
            <div className="flex flex-wrap gap-2 px-4 pb-2">
              {chips.slice(0, 4).map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => sendMessage(label)}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <div className="border-t border-border p-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type to complete a flow..."
                className="flex-1 rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
                disabled={isThinking}
              />
              <button
                type="submit"
                disabled={isThinking || !input.trim()}
                className="rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
