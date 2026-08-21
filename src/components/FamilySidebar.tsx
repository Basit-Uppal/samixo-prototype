"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  TrendingUp,
  Network,
  BookOpen,
  ArrowLeftRight,
  BookUser,
  Receipt,
  Users,
  Landmark,
  PieChart,
  Building2,
  Calculator,
  Table2,
  BarChart3,
  FileText,
  Globe,
  Percent,
  LineChart,
  Layers,
  Activity,
  Droplets,
  Shield,
  FileStack,
  GitBranch,
  Heart,
  Archive,
  ClipboardList,
  Settings,
  ChevronDown,
  ChevronRight,
  LucideIcon,
} from "lucide-react";
import { LogoMark } from "./LogoMark";
import { FAMILY_NAV_SECTIONS, FAMILY_NAV_BOTTOM, FAMILY_MEMBER_COLORS, type FamilyNavItem } from "@/constants/familyNav";
import { familyProfile } from "@/mock/mockFamilyOffice";

const STORAGE_KEY = "family-sidebar-sections";

function getStoredCollapsed(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function setStoredCollapsed(next: Record<string, boolean>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
}

const ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard,
  TrendingUp,
  Network,
  BookOpen,
  ArrowLeftRight,
  BookUser,
  Receipt,
  Users,
  Landmark,
  PieChart,
  Building2,
  Calculator,
  Table2,
  BarChart3,
  FileText,
  Globe,
  Percent,
  LineChart,
  Layers,
  Activity,
  Droplets,
  Shield,
  FileStack,
  GitBranch,
  Heart,
  Archive,
  ClipboardList,
  Settings,
};

function NavLink({ item, collapsed }: { item: FamilyNavItem; collapsed: boolean }) {
  const pathname = usePathname();
  const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
  const Icon = ICON_MAP[item.icon] ?? LayoutDashboard;

  return (
    <Link
      href={item.href}
      className={`mx-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
        isActive
          ? "border-l-[3px] border-primary bg-primary/10 font-medium text-primary"
          : "border-l-[3px] border-transparent text-muted hover:bg-gray-100 hover:text-[var(--color-sidebar)]"
      }`}
    >
      <Icon className="h-5 w-5 shrink-0" />
      {!collapsed && <span>{item.label}</span>}
    </Link>
  );
}

function MemberLink({ memberId, label, href }: { memberId: string; label: string; href: string }) {
  const pathname = usePathname();
  const isActive = pathname === href;
  const { color } = FAMILY_MEMBER_COLORS[memberId] ?? { color: "#6B7280" };

  return (
    <Link
      href={href}
      className={`mx-2 ml-7 flex items-center gap-2 rounded-lg px-3 py-1.5 text-[12px] font-normal transition-colors ${
        isActive
          ? "border-l-[3px] border-primary bg-primary/10 text-[var(--color-sidebar)]"
          : "border-l-[3px] border-transparent text-muted hover:bg-gray-100 hover:text-[var(--color-sidebar)]"
      }`}
    >
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <span>{label}</span>
    </Link>
  );
}

function HouseholdBooksBlock({
  item,
  collapsed,
  hoverPopover,
  setHoverPopover,
}: {
  item: FamilyNavItem;
  collapsed: boolean;
  hoverPopover: boolean;
  setHoverPopover: (v: boolean) => void;
}) {
  const pathname = usePathname();
  const isParentActive = pathname === item.href || pathname?.startsWith(item.href + "/");
  const Icon = ICON_MAP[item.icon] ?? BookUser;
  const children = item.children ?? [];

  if (collapsed) {
    return (
      <div
        className="relative"
        onMouseEnter={() => setHoverPopover(true)}
        onMouseLeave={() => setHoverPopover(false)}
      >
        <Link
          href={item.href}
          className={`mx-2 flex items-center justify-center rounded-lg py-2 text-sm transition-colors ${
            isParentActive
              ? "border-l-[3px] border-primary bg-primary/10 font-medium text-primary"
              : "border-l-[3px] border-transparent text-muted hover:bg-gray-100 hover:text-[var(--color-sidebar)]"
          }`}
        >
          <Icon className="h-5 w-5 shrink-0" />
        </Link>
        {hoverPopover && (
          <div className="absolute left-full top-0 z-50 ml-1 min-w-[200px] rounded-lg border border-[var(--color-border)] bg-white py-2 shadow-xl">
            <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
              Household Books
            </p>
            {children.map((c) => (
              <Link
                key={c.memberId}
                href={c.href}
                className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-sidebar)] hover:bg-gray-100"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: FAMILY_MEMBER_COLORS[c.memberId]?.color ?? "#6B7280" }}
                />
                {c.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <Link
        href={item.href}
        className={`mx-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
          isParentActive
            ? "border-l-[3px] border-primary bg-primary/10 font-medium text-primary"
            : "border-l-[3px] border-transparent text-muted hover:bg-gray-100 hover:text-[var(--color-sidebar)]"
        }`}
      >
        <Icon className="h-5 w-5 shrink-0" />
        <span>{item.label}</span>
      </Link>
      {children.map((c) => (
        <MemberLink key={c.memberId} memberId={c.memberId} label={c.label} href={c.href} />
      ))}
    </>
  );
}

export function FamilySidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [sectionCollapsed, setSectionCollapsed] = useState<Record<string, boolean>>(() => getStoredCollapsed());
  const [hoverHouseholdPopover, setHoverHouseholdPopover] = useState(false);

  const toggleSection = (title: string) => {
    setSectionCollapsed((prev) => {
      const next = { ...prev, [title]: !prev[title] };
      setStoredCollapsed(next);
      return next;
    });
  };

  return (
    <aside
      className={`flex min-h-full flex-col bg-white text-[var(--color-sidebar)] transition-[width] duration-200 border-r border-[var(--color-border)] ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      <div className="flex h-14 items-center justify-between border-b border-[var(--color-border)] px-3">
        {!collapsed && (
          <Link
            href="/family/dashboard"
            className="flex items-center gap-2 font-display text-lg font-semibold text-[var(--color-sidebar)]"
          >
            <LogoMark size={26} />
            <span className="tracking-[0.18em] text-xs uppercase">SAMIXO</span>
          </Link>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="rounded p-1.5 text-muted hover:bg-gray-100 hover:text-[var(--color-sidebar)]"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <span className="inline-block">{collapsed ? "›" : "‹"}</span>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-2">
        {FAMILY_NAV_SECTIONS.map((section) => {
          const isSectionCollapsed = sectionCollapsed[section.title];
          return (
            <div key={section.title} className="mt-5 first:mt-2">
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleSection(section.title)}
                  className="mb-1 flex w-full items-center gap-1 px-4 pt-1 text-left text-[10px] font-medium uppercase tracking-[0.08em] text-muted hover:text-[var(--color-sidebar)]"
                >
                  {isSectionCollapsed ? (
                    <ChevronRight className="h-3 w-3 shrink-0" />
                  ) : (
                    <ChevronDown className="h-3 w-3 shrink-0" />
                  )}
                  {section.title}
                </button>
              )}
              <div
                className="grid transition-[grid-template-rows] duration-200 ease-out"
                style={{ gridTemplateRows: collapsed || isSectionCollapsed ? "0fr" : "1fr" }}
              >
                <div className="min-h-0 overflow-hidden">
                  {section.items.map((item) => (
                    <div key={item.href + (item.children?.length ? "-hb" : "")}>
                      {item.dividerBefore && (
                        <div className="mx-2 my-1 border-t border-[var(--color-border)]" role="separator" />
                      )}
                      {item.children?.length ? (
                        <HouseholdBooksBlock
                          item={item}
                          collapsed={collapsed}
                          hoverPopover={hoverHouseholdPopover}
                          setHoverPopover={setHoverHouseholdPopover}
                        />
                      ) : (
                        <NavLink item={item} collapsed={collapsed} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        <div className="mt-5 first:mt-2">
          <NavLink item={FAMILY_NAV_BOTTOM} collapsed={collapsed} />
        </div>
      </nav>

      <div className="border-t border-[var(--color-border)] p-3">
        <div className={`flex items-center gap-3 rounded-lg px-3 py-2 ${collapsed ? "justify-center" : ""}`}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-sm font-medium text-primary">
            R
          </span>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[var(--color-sidebar)]">{familyProfile.principalName}</p>
              <p className="truncate text-xs text-muted">{familyProfile.officeName}</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
