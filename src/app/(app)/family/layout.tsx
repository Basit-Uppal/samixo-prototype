"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useRole } from "@/context/RoleContext";
import type { Role } from "@/context/RoleContext";

const ROLE_HOME: Record<Role, string> = {
  PLATFORM_ADMIN: "/admin",
  FIRM_OWNER: "/dashboard",
  FAMILY_OFFICE_OWNER: "/family/dashboard",
  ACCOUNTANT: "/dashboard",
  CLIENT_VIEWER: "/portal",
};

/** All /family/* routes are only accessible when role === FAMILY_OFFICE_OWNER. */
export default function FamilyOfficeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { role } = useRole();

  useEffect(() => {
    if (role !== "FAMILY_OFFICE_OWNER") {
      router.replace(ROLE_HOME[role]);
    }
  }, [role, router]);

  if (role !== "FAMILY_OFFICE_OWNER") {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-muted">Redirecting…</p>
      </div>
    );
  }

  return <>{children}</>;
}
