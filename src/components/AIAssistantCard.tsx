"use client";

import { useRef } from "react";

type AIAssistantCardProps = {
  /** Greeting line, e.g. "✨ Good morning, James." */
  greeting: string;
  /** Placeholder for the chat input */
  placeholder?: string;
  /** Quick action pill labels */
  pills?: string[];
  /** Optional context label above greeting (e.g. "Firm Owner dashboard") */
  context?: string;
  /** When a pill is clicked, pre-fill the chat input with this label */
  onPillClick?: (label: string) => void;
};

export function AIAssistantCard({
  greeting,
  placeholder = "Ask WyzerLens anything...",
  pills = ["Briefing", "Month-End Status", "Client Overview", "Tax Deadlines"],
  context,
  onPillClick,
}: AIAssistantCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handlePillClick = (label: string) => {
    if (onPillClick) {
      onPillClick(label);
    } else if (inputRef.current) {
      inputRef.current.value = label;
      inputRef.current.focus();
    }
  };

  return (
    <section className="rounded-card border border-border bg-surface p-6 shadow-card">
      <div>
        {context && (
          <p className="text-xs uppercase tracking-wide text-muted">{context}</p>
        )}
        <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--color-sidebar)]">
          {greeting}
        </h2>
      </div>

      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex-1">
          <div className="flex items-center gap-3 rounded-input border border-border bg-surface px-3 py-2 shadow-sm">
            <span className="text-muted text-lg">+</span>
            <input
              ref={inputRef}
              type="text"
              placeholder={placeholder}
              className="flex-1 bg-transparent text-sm font-mono placeholder:text-muted focus:outline-none"
            />
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-input border border-border bg-background px-3 py-1.5 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
            >
              Orchestrator
              <span aria-hidden>▾</span>
            </button>
            <button
              type="button"
              aria-label="Voice input"
              className="rounded-full border border-border bg-background p-2 text-muted hover:bg-[var(--color-background)]"
            >
              <span className="inline-block h-3 w-3 rounded-full bg-[var(--color-secondary)]" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        {pills.map((label) => (
          <button
            key={label}
            type="button"
            onClick={() => handlePillClick(label)}
            className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
