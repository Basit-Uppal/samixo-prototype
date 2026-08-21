"use client";

import dynamic from "next/dynamic";

const BudgetClient = dynamic(() => import("./BudgetClient"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[60vh] items-center justify-center">
      <p className="text-muted">Loading budget…</p>
    </div>
  ),
});

export default function BudgetVsActualPage() {
  return <BudgetClient />;
}
