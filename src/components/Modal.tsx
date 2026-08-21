"use client";

import { useEffect } from "react";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: "default" | "lg";
};

export function Modal({ open, onClose, title, children, size = "default" }: ModalProps) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const maxWidth = size === "lg" ? "max-w-xl" : "max-w-md";

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/30 transition-opacity"
        aria-hidden
        onClick={onClose}
      />
      <div
        className={`fixed left-1/2 top-1/2 z-50 w-full ${maxWidth} -translate-x-1/2 -translate-y-1/2 rounded-card border border-border bg-surface p-6 shadow-card`}
        role="dialog"
        aria-modal
        aria-labelledby="modal-title"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="modal-title" className="font-display text-lg font-semibold text-[var(--color-sidebar)]">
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
        {children}
      </div>
    </>
  );
}
