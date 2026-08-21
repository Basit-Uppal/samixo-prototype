"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useRole } from "@/context/RoleContext";
import { ROLES, ROLE_LABELS } from "@/constants/roles";
import type { Role } from "@/context/RoleContext";

const ROLE_HOME: Record<Role, string> = {
  PLATFORM_ADMIN: "/admin",
  FIRM_OWNER: "/dashboard",
  FAMILY_OFFICE_OWNER: "/family/dashboard",
  ACCOUNTANT: "/dashboard",
  CLIENT_VIEWER: "/portal",
};

/**
 * Prototype-only dropdown to switch active role. Shows "Viewing as: ROLE_KEY ▾".
 * On switch: re-renders sidebar (only relevant nav for that role) and navigates to that role's home.
 */
export function RoleSwitcher() {
  const router = useRouter();
  const { role, setRole } = useRole();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectRole = (r: Role) => {
    setRole(r);
    setOpen(false);
    router.push(ROLE_HOME[r]);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-sm font-medium text-[var(--color-sidebar)] shadow-sm hover:bg-[var(--color-background)]"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
          {role.charAt(0)}
        </span>
        <span>Viewing as: {role} ▾</span>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full z-50 mt-1 min-w-[200px] rounded-card border border-border bg-surface py-1 shadow-card"
          role="listbox"
        >
          {ROLES.map((r) => (
            <button
              key={r}
              type="button"
              role="option"
              aria-selected={r === role}
              onClick={() => handleSelectRole(r as Role)}
              className={`w-full px-4 py-2 text-left text-sm ${
                r === role
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-[var(--color-sidebar)] hover:bg-[var(--color-background)]"
              }`}
            >
              {r} — {ROLE_LABELS[r as Role]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
