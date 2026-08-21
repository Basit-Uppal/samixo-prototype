"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRole } from "@/context/RoleContext";
import { useSearch } from "@/context/SearchContext";
import { RoleSwitcher } from "./RoleSwitcher";
import { Bell, Search } from "lucide-react";

const FAMILY_NOTIFICATIONS = [
  { id: "n1", message: "Capital call notice: Blackstone — $250K due Mar 15", time: "2h ago", icon: "💰", href: "/family/dashboard" },
  { id: "n2", message: "K-1 available: Cedar Hill Capital LP", time: "5h ago", icon: "📄", href: "/family/k1-ingestion" },
  { id: "n3", message: "PRL interest overdue — attribution risk", time: "1d ago", icon: "⚠", href: "/family/prl" },
  { id: "n4", message: "Emma's T3 slip has been received — match to income entry", time: "3h ago", icon: "📋", href: "/family/members/mem_003?tab=tax-slips" },
  { id: "n5", message: "Trust retained income ($47,600) will be taxed at top rate. Allocate before Dec 31.", time: "1d ago", icon: "⚠", href: "/family/members/trust-allocation" },
];

type TopBarProps = {
  breadcrumbs?: string[];
  title?: string;
};

export function TopBar({ breadcrumbs = ["Dashboard"], title }: TopBarProps) {
  const { role } = useRole();
  const { openSearch } = useSearch();
  const isClientPortal = role === "CLIENT_VIEWER";
  const isFamilyOffice = role === "FAMILY_OFFICE_OWNER";
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    }
    if (notifOpen) document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [notifOpen]);

  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface px-6">
      <div className="flex items-center gap-3 text-sm">
        {isFamilyOffice ? (
          <>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-mono text-xs">
              H
            </div>
            <div>
              <p className="font-semibold text-[var(--color-sidebar)]">Hartwell Family Office</p>
              <p className="text-[12px] text-muted">CAD $47.5M · 8 Entities</p>
            </div>
            <span className="text-muted mx-1">·</span>
          </>
        ) : null}
        <span className="text-muted">{breadcrumbs.join(" / ")}</span>
        {title && <span className="text-muted">/</span>}
        {title && <span className="font-medium text-[var(--color-sidebar)]">{title}</span>}
      </div>

      <div className="flex items-center gap-4">
        {isFamilyOffice && (
          <button type="button" onClick={openSearch} aria-label="Search" className="rounded-full p-2 text-muted hover:bg-[var(--color-background)] hover:text-[var(--color-sidebar)]" title="Search (⌘K)">
            <Search className="h-5 w-5" />
          </button>
        )}
        {isFamilyOffice && (
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative rounded-full p-2 text-muted hover:bg-[var(--color-background)] hover:text-[var(--color-sidebar)]"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-danger)] text-[10px] font-medium text-white">
                {FAMILY_NOTIFICATIONS.length}
              </span>
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-full z-50 mt-1 w-80 rounded-lg border border-border bg-surface py-2 shadow-lg">
                <p className="px-3 py-1 text-xs font-semibold uppercase text-muted">Notifications</p>
                {FAMILY_NOTIFICATIONS.map((n) => (
                  <Link
                    key={n.id}
                    href={n.href}
                    onClick={() => setNotifOpen(false)}
                    className="flex items-start gap-2 px-3 py-2 hover:bg-[var(--color-background)]"
                  >
                    <span className="text-base">{n.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-[var(--color-sidebar)]">{n.message}</p>
                      <p className="text-xs text-muted">{n.time}</p>
                    </div>
                    <span className="text-xs font-medium text-primary">View</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
        {!isFamilyOffice && (
          <button
            type="button"
            aria-label="Notifications"
            className="rounded-full p-2 text-muted hover:bg-[var(--color-background)] hover:text-[var(--color-sidebar)]"
          >
            <span className="inline-block h-5 w-5 text-center text-lg">🔔</span>
          </button>
        )}
        {!isClientPortal && <RoleSwitcher />}
        <div
          className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary"
          aria-hidden
        >
          {isClientPortal ? "E" : isFamilyOffice ? "R" : "J"}
        </div>
      </div>
    </header>
  );
}
