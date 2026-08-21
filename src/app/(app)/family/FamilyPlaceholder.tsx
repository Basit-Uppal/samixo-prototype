"use client";

import { familyProfile } from "@/mock/mockFamilyOffice";

export function FamilyPlaceholder({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <h1 className="font-display text-2xl font-semibold text-[var(--color-sidebar)]">{title}</h1>
      <p className="mt-1 text-sm text-muted">
        Family Office · {familyProfile.officeName}
      </p>
      <div className="mt-8 rounded-card border border-border bg-surface p-8 shadow-card">
        <p className="text-muted">
          This section is a placeholder for the <strong>{title}</strong> view. Content will be built out for the family office workflow.
        </p>
        <p className="mt-4 text-xs text-muted">
          Family: {familyProfile.name} · Principal: {familyProfile.principalName} · Jurisdiction: {familyProfile.jurisdiction}
        </p>
      </div>
    </div>
  );
}
