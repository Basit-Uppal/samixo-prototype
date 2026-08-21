"use client";

import dynamic from "next/dynamic";

const InvestmentsClient = dynamic(() => import("./InvestmentsClient"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[60vh] items-center justify-center">
      <p className="text-muted">Loading investment overview…</p>
    </div>
  ),
});

export default function InvestmentOverviewPage() {
  return <InvestmentsClient />;
}
