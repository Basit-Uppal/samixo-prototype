"use client";

import { Layers, Building2, Archive, Heart, LucideIcon } from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  alternatives: Layers,
  vendors: Building2,
  vault: Archive,
  grants: Heart,
};

type FamilyEmptyStateProps = {
  variant: "alternatives" | "vendors" | "vault" | "grants";
  ctaLabel: string;
  onCtaClick: () => void;
};

const CONTENT: Record<string, { title: string; description: string }> = {
  alternatives: {
    title: "No alternative investments tracked",
    description: "Add your first alternative investment to track NAV and capital calls.",
  },
  vendors: {
    title: "No vendors yet",
    description: "Add vendors to track payments and manage year-end 1099s.",
  },
  vault: {
    title: "Your vault is empty",
    description: "Upload trust documents, tax returns, and agreements to centralize your records.",
  },
  grants: {
    title: "No grants recorded",
    description: "Record foundation grants to track your minimum distribution requirements.",
  },
};

export function FamilyEmptyState({ variant, ctaLabel, onCtaClick }: FamilyEmptyStateProps) {
  const Icon = ICON_MAP[variant] ?? Archive;
  const { title, description } = CONTENT[variant] ?? CONTENT.vault;

  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-border bg-surface py-16 px-6 text-center">
      <Icon className="h-12 w-12 text-muted mb-4" />
      <h3 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>
      <button
        type="button"
        onClick={onCtaClick}
        className="mt-4 rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
      >
        {ctaLabel}
      </button>
    </div>
  );
}
