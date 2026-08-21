"use client";

import dynamic from "next/dynamic";

const GainsLossClient = dynamic(() => import("./GainsLossClient"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[60vh] items-center justify-center">
      <p className="text-muted">Loading capital gains…</p>
    </div>
  ),
});

export default function CapitalGainsLossPage() {
  return <GainsLossClient />;
}
