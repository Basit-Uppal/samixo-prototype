import type { Role } from "@/context/RoleContext";

export const ROLES: Role[] = [
  "PLATFORM_ADMIN",
  "FIRM_OWNER",
  "FAMILY_OFFICE_OWNER",
  "ACCOUNTANT",
  "CLIENT_VIEWER",
];

export const ROLE_LABELS: Record<Role, string> = {
  PLATFORM_ADMIN: "Platform Admin",
  FIRM_OWNER: "Firm Owner",
  FAMILY_OFFICE_OWNER: "Family Office Owner",
  ACCOUNTANT: "Accountant",
  CLIENT_VIEWER: "Client Viewer",
};
