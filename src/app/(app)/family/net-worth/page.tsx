"use client";

import dynamic from "next/dynamic";

const NetWorthClient = dynamic(() => import("./NetWorthClient"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[60vh] items-center justify-center">
      <p className="text-muted">Loading net worth…</p>
    </div>
  ),
});

export default function NetWorthPage() {
  return <NetWorthClient />;
}
