"use client";

import { useState } from "react";

const MOCK_MESSAGES = [
  { id: "m1", from: "Priya Menon", body: "Hi Emily, the October bank statement has been processed. You can review the reconciliation summary in Reports when ready.", timestamp: "Oct 28, 2024 10:30 AM", isFromAccountant: true },
  { id: "m2", from: "Emily", body: "Thanks Priya. I’ll take a look this week.", timestamp: "Oct 28, 2024 11:15 AM", isFromAccountant: false },
  { id: "m3", from: "Priya Menon", body: "Q3 Trial Balance is ready. Let me know if you have any questions before we move to tax prep.", timestamp: "Oct 25, 2024 3:00 PM", isFromAccountant: true },
  { id: "m4", from: "Emily", body: "Looks good. When do you need the additional docs for the tax workpaper?", timestamp: "Oct 26, 2024 9:00 AM", isFromAccountant: false },
  { id: "m5", from: "Priya Menon", body: "By Nov 5 would be ideal. I’ve uploaded a draft in Documents.", timestamp: "Oct 26, 2024 2:20 PM", isFromAccountant: true },
];

export default function PortalMessagesPage() {
  const [compose, setCompose] = useState("");

  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">
        Messages
      </h1>
      <p className="mt-1 text-sm text-muted">
        Secure messages with your accountant, Priya Menon.
      </p>

      <div className="mt-8 rounded-card border border-border bg-surface shadow-card overflow-hidden flex flex-col max-h-[600px]">
        {/* Message thread */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {MOCK_MESSAGES.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.isFromAccountant ? "justify-start" : "justify-end"}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-3 ${
                  msg.isFromAccountant
                    ? "bg-[var(--color-background)] text-[var(--color-sidebar)]"
                    : "bg-primary/10 text-[var(--color-sidebar)]"
                }`}
              >
                <p className="text-xs font-medium text-muted">{msg.from} · {msg.timestamp}</p>
                <p className="mt-1 text-sm">{msg.body}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Compose */}
        <div className="border-t border-border p-4">
          <textarea
            value={compose}
            onChange={(e) => setCompose(e.target.value)}
            placeholder="Type your message..."
            rows={2}
            className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          />
          <button
            type="button"
            className="mt-2 rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Send Message
          </button>
        </div>
      </div>
    </div>
  );
}
