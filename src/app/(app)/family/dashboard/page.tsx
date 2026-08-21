"use client";

import dynamic from "next/dynamic";

const FamilyDashboardClient = dynamic(
  () => import("./FamilyDashboardClient"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted">Loading dashboard…</p>
      </div>
    ),
  }
);

export default function FamilyDashboardPage() {
  return <FamilyDashboardClient />;
}
