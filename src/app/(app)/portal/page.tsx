"use client";

import Link from "next/link";

const RECENT_ACTIVITY = [
  { id: "1", text: "Bank statement processed — Oct 2024" },
  { id: "2", text: "Q3 Trial Balance ready to review" },
  { id: "3", text: "Tax workpaper uploaded by your accountant" },
  { id: "4", text: "Engagement letter signed — FY2024" },
];

export default function PortalHomePage() {
  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      {/* Welcome card */}
      <div className="rounded-card border border-border bg-surface p-6 shadow-card">
        <h1 className="font-display text-xl font-semibold text-[var(--color-sidebar)]">
          Welcome back, Emily.
        </h1>
        <p className="mt-1 text-sm text-muted">
          Here’s your Brightside Logistics portal overview.
        </p>
      </div>

      {/* Your Accountant card */}
      <div className="mt-6 rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="text-sm font-medium text-muted uppercase tracking-wide">Your Accountant</h2>
        <p className="mt-2 font-medium text-[var(--color-sidebar)]">Priya Menon</p>
        <p className="text-sm text-muted">priya@hartwell.com</p>
        <Link
          href="/portal/messages"
          className="mt-3 inline-block rounded-input bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Send Message
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="mt-8">
        <h2 className="font-display text-lg font-semibold text-[var(--color-sidebar)] mb-4">
          Recent Activity
        </h2>
        <ul className="rounded-card border border-border bg-surface divide-y divide-[var(--color-border)] shadow-card overflow-hidden">
          {RECENT_ACTIVITY.map((item) => (
            <li key={item.id} className="px-6 py-4 text-sm text-[var(--color-sidebar)]">
              {item.text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
