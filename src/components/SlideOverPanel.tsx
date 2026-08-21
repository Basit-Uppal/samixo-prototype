"use client";

import { useEffect } from "react";

type SlideOverPanelProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  /** Panel width: default 512px (max-w-lg), narrow 480px */
  width?: "default" | "narrow";
};

export function SlideOverPanel({ open, onClose, title, children, width = "default" }: SlideOverPanelProps) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const widthClass = width === "narrow" ? "max-w-[480px]" : "max-w-lg";

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/30 transition-opacity"
        aria-hidden
        onClick={onClose}
      />
      <div
        className={`fixed right-0 top-0 z-50 flex h-full w-full ${widthClass} flex-col border-l border-border bg-surface shadow-card`}
        role="dialog"
        aria-modal
        aria-labelledby="slideover-title"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 id="slideover-title" className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-2 text-muted hover:bg-[var(--color-background)] hover:text-[var(--color-sidebar)]"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </>
  );
}
