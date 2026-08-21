"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRole } from "@/context/RoleContext";
import { LogoMark } from "./LogoMark";

const ICONS: Record<string, string> = {
  "+": "+",
  Q: "⌕",
  Chat: "💬",
  Grid: "▦",
  Admin: "⚙",
  Users: "👥",
  Doc: "📑",
  Agent: "🤖",
  File: "📄",
  Briefcase: "💼",
  Flow: "↻",
  Chart: "▣",
  Gear: "⚙",
  People: "👤",
  Home: "⌂",
};

export function Sidebar() {
  const { navItems, role } = useRole();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const isClientPortal = role === "CLIENT_VIEWER";

  return (
    <aside
      className={`flex min-h-full flex-col bg-white text-[var(--color-sidebar)] transition-[width] duration-200 border-r border-[var(--color-border)] ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      <div className="flex h-14 items-center justify-between border-b border-[var(--color-border)] px-3">
        {!collapsed && (
          isClientPortal ? (
            <Link href="/portal" className="font-display text-lg font-semibold text-[var(--color-sidebar)] hover:opacity-90">
              Portal
            </Link>
          ) : (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 font-display text-lg font-semibold text-[var(--color-sidebar)]"
            >
              <LogoMark size={26} />
              <span className="tracking-[0.18em] text-xs uppercase">SAMIXO</span>
            </Link>
          )
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="rounded p-1.5 text-muted hover:bg-[var(--color-background)] hover:text-[var(--color-sidebar)]"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <span className="inline-block">{collapsed ? "›" : "‹"}</span>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-2">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || (item.href !== "#" && pathname?.startsWith(item.href));
          const icon = ICONS[item.icon ?? ""] ?? "•";
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`mx-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted hover:bg-[var(--color-background)] hover:text-[var(--color-sidebar)]"
              }`}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center text-xs">
                {icon}
              </span>
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[var(--color-border)] p-3">
        <div
          className={`flex items-center gap-3 rounded-lg px-3 py-2 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
            {isClientPortal ? "E" : "J"}
          </span>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[var(--color-sidebar)]">{isClientPortal ? "Emily" : "James"}</p>
              <p className="truncate text-xs text-muted">{isClientPortal ? "Client" : "Firm Owner · Free plan"}</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
