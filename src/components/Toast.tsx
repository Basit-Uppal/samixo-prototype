"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type ToastType = "success" | "error" | "warning" | "info" | "loading";

type ToastAction = { label: string; onClick: () => void };

type ToastItem = {
  id: string;
  type: ToastType;
  message: string;
  timestamp: number;
  action?: ToastAction;
  duration?: number;
};

type ToastContextValue = {
  toasts: ToastItem[];
  show: (type: ToastType, message: string, options?: { id?: string; action?: ToastAction; duration?: number }) => string;
  dismiss: (id: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const MAX_TOASTS = 3;
const DEFAULT_DURATION: Record<ToastType, number> = {
  success: 3000,
  info: 4000,
  warning: 5000,
  error: 6000,
  loading: 0,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const show = useCallback(
    (
      type: ToastType,
      message: string,
      options?: { id?: string; action?: ToastAction; duration?: number }
    ): string => {
      const id = options?.id ?? `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const duration = options?.duration ?? DEFAULT_DURATION[type];
      setToasts((prev) => {
        const next = prev.filter((t) => t.id !== id);
        next.push({
          id,
          type,
          message,
          timestamp: Date.now(),
          action: options?.action,
          duration: type === "loading" ? 0 : duration,
        });
        if (next.length > MAX_TOASTS) next.shift();
        return next;
      });
      if (duration > 0) {
        setTimeout(() => {
          setToasts((p) => p.filter((t) => t.id !== id));
        }, duration);
      }
      return id;
    },
    []
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, show, dismiss }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="alert"
          className={`flex items-center justify-between gap-4 rounded-card border px-4 py-3 shadow-card animate-[wyzer-toast-in_0.2s_ease-out] ${
            t.type === "success"
              ? "border-[var(--color-success)]/30 bg-surface"
              : t.type === "error"
              ? "border-[var(--color-danger)]/30 bg-surface"
              : t.type === "warning"
              ? "border-[var(--color-warning)]/30 bg-surface"
              : t.type === "loading"
              ? "border-primary/30 bg-surface"
              : "border-border bg-surface"
          }`}
        >
          <div className="flex flex-1 items-center gap-2">
            {t.type === "loading" && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            )}
            <span className="text-sm font-medium text-[var(--color-sidebar)]">{t.message}</span>
          </div>
          <div className="flex items-center gap-1">
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action?.onClick();
                  onDismiss(t.id);
                }}
                className="rounded px-2 py-1 text-xs font-medium text-primary hover:bg-primary/10"
              >
                {t.action.label}
              </button>
            )}
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              className="rounded p-1 text-muted hover:bg-[var(--color-background)]"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) return { show: () => "", toasts: [], dismiss: () => {} };
  return ctx;
}
