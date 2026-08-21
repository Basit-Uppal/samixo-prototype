"use client";

import dynamic from "next/dynamic";

const PerformanceClient = dynamic(() => import("./PerformanceClient"), {
  ssr: false,
  loading: () => <div className="flex min-h-[60vh] items-center justify-center"><p className="text-muted">Loading performance…</p></div>,
});

export default function PerformancePage() {
  return <PerformanceClient />;
}
