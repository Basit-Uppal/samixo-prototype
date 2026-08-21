"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type TeamUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  lastLogin: string;
  status: string;
};

const INITIAL_USERS: TeamUser[] = [
  { id: "u1", name: "James Miller", email: "james.miller@hartwellcpa.com", role: "Firm Owner", lastLogin: "Oct 28, 2024 9:15 AM", status: "Active" },
  { id: "u2", name: "Amelia Chen", email: "amelia.chen@hartwellcpa.com", role: "Accountant", lastLogin: "Oct 28, 2024 8:42 AM", status: "Active" },
  { id: "u3", name: "Priya Rao", email: "priya.rao@hartwellcpa.com", role: "Accountant", lastLogin: "Oct 27, 2024 4:20 PM", status: "Active" },
  { id: "u4", name: "Marcus Lee", email: "marcus.lee@hartwellcpa.com", role: "Client Viewer", lastLogin: "Oct 25, 2024 11:00 AM", status: "Inactive" },
];

type TeamContextValue = {
  users: TeamUser[];
  addUser: (user: Omit<TeamUser, "id" | "lastLogin">) => void;
};

const TeamContext = createContext<TeamContextValue | null>(null);

export function TeamProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<TeamUser[]>(INITIAL_USERS);

  const addUser = useCallback((user: Omit<TeamUser, "id" | "lastLogin">) => {
    setUsers((prev) => [
      ...prev,
      {
        ...user,
        id: `u${Date.now()}`,
        lastLogin: "Just added",
      },
    ]);
  }, []);

  return (
    <TeamContext.Provider value={{ users, addUser }}>
      {children}
    </TeamContext.Provider>
  );
}

export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) throw new Error("useTeam must be used within TeamProvider");
  return ctx;
}
