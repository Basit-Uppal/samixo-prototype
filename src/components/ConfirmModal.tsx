"use client";

import { useState, useEffect } from "react";

export type ConfirmModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  confirmStyle?: "primary" | "danger";
  isLoading?: boolean;
  typedConfirmation?: string;
};

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  confirmStyle = "danger",
  isLoading = false,
  typedConfirmation,
}: ConfirmModalProps) {
  const [typed, setTyped] = useState("");
  const canConfirm = !typedConfirmation || typed === typedConfirmation;

  useEffect(() => {
    if (!isOpen) setTyped("");
  }, [isOpen]);

  const handleConfirm = async () => {
    if (!canConfirm) return;
    await Promise.resolve(onConfirm());
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in duration-150"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-md rounded-card border border-border bg-surface p-6 shadow-card animate-in zoom-in-95 duration-180"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-lg font-semibold text-[var(--color-sidebar)]">{title}</h3>
        <div className="mt-2 text-sm text-muted">{message}</div>
        {typedConfirmation && (
          <div className="mt-4">
            <label className="block text-xs font-medium text-muted">
              Type {typedConfirmation} to confirm
            </label>
            <input
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              className="mt-1 w-full rounded-input border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder={typedConfirmation}
            />
          </div>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-input border border-border bg-background px-4 py-2 text-sm font-medium text-muted hover:bg-[var(--color-background)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!canConfirm || isLoading}
            className={`rounded-input px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${
              confirmStyle === "danger"
                ? "bg-[var(--color-danger)] hover:opacity-90"
                : "bg-primary hover:opacity-90"
            }`}
          >
            {isLoading ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Processing...
              </span>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
