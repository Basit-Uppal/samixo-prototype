"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type Role = "PLATFORM_ADMIN" | "FIRM_OWNER" | "FAMILY_OFFICE_OWNER" | "ACCOUNTANT" | "CLIENT_VIEWER";

type NavItem = { label: string; href: string; icon?: string };

const NAV_ITEMS: NavItem[] = [
  // Firm / accountant app
  { label: "Dashboard", href: "/dashboard", icon: "Grid" },
  { label: "Platform Admin", href: "/admin", icon: "Admin" },
  { label: "Clients", href: "/clients", icon: "Users" },
  { label: "Engagements", href: "/engagements", icon: "Briefcase" },
  { label: "Documents", href: "/documents", icon: "Doc" },
  { label: "Agent Tasks", href: "/agent-tasks", icon: "Agent" },
  { label: "Reports", href: "#", icon: "Chart" },
  { label: "Settings", href: "/settings", icon: "Gear" },
  { label: "Users & Roles", href: "/users", icon: "People" },
  // Client portal (CLIENT_VIEWER only)
  { label: "My Portal", href: "/portal", icon: "Home" },
  { label: "My Documents", href: "/portal/documents", icon: "Doc" },
  { label: "Portal Reports", href: "/portal/reports", icon: "Chart" },
  { label: "Messages", href: "/portal/messages", icon: "Chat" },
];

/** Only nav labels relevant to each role — no extra options. */
const ROLE_NAV: Record<Role, string[]> = {
  PLATFORM_ADMIN: ["Dashboard", "Platform Admin", "Engagements", "Settings", "Users & Roles"],
  FIRM_OWNER: ["Dashboard", "Clients", "Engagements", "Documents", "Agent Tasks", "Reports", "Settings", "Users & Roles"],
  FAMILY_OFFICE_OWNER: ["Dashboard", "Clients", "Engagements", "Documents", "Agent Tasks", "Reports", "Settings", "Users & Roles"],
  ACCOUNTANT: ["Dashboard", "Clients", "Engagements", "Documents", "Agent Tasks", "Reports", "Settings"],
  CLIENT_VIEWER: ["My Portal", "My Documents", "Portal Reports", "Messages"],
};

type RoleContextValue = {
  role: Role;
  setRole: (r: Role) => void;
  navItems: NavItem[];
  can: (permission: string) => boolean;
};

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>("FIRM_OWNER");
  const setRole = useCallback((r: Role) => setRoleState(r), []);

  const allowedLabels = ROLE_NAV[role];
  const navItems = NAV_ITEMS.filter((item) => allowedLabels.includes(item.label));

  const can = useCallback(
    (permission: string) => {
      if (permission === "users_and_roles") return role === "PLATFORM_ADMIN" || role === "FIRM_OWNER" || role === "FAMILY_OFFICE_OWNER";
      if (permission === "settings") return role !== "CLIENT_VIEWER";
      return true;
    },
    [role]
  );

  return (
    <RoleContext.Provider value={{ role, setRole, navItems, can }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}
