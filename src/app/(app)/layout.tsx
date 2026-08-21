"use client";

import { usePathname } from "next/navigation";
import { RoleProvider, useRole } from "@/context/RoleContext";
import { TeamProvider } from "@/context/TeamContext";
import { ChatProvider } from "@/context/ChatContext";
import { ToastProvider } from "@/components/Toast";
import { SearchProvider } from "@/context/SearchContext";
import { Sidebar } from "@/components/Sidebar";
import { FamilySidebar } from "@/components/FamilySidebar";
import { TopBar } from "@/components/TopBar";
import { GlobalSearch } from "@/components/GlobalSearch";
import { FloatingChat } from "@/components/FloatingChat";

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  admin: "Platform Admin",
  clients: "Clients",
  documents: "Documents",
  "agent-tasks": "Agent Tasks",
  engagements: "Engagements",
  settings: "Settings",
  users: "Users & Roles",
  add: "Add User",
  portal: "My Portal",
  reports: "Reports",
  messages: "Messages",
  family: "Family Office",
  "net-worth": "Net Worth",
  entities: "Entity Registry",
  ledger: "Consolidated Ledger",
  intercompany: "Intercompany",
  "bill-pay": "Bill Pay",
  payroll: "Household Payroll",
  assets: "Personal Assets",
  budget: "Budget vs. Actual",
  vendors: "Vendors & 1099s",
  tax: "Tax Dashboard",
  "tax-lots": "Tax Lot Manager",
  "gains-loss": "Capital Gains/Loss",
  "k1-ingestion": "K-1 & T3 Ingestion",
  compliance: "Cross-Border Compliance",
  prl: "Prescribed Rate Loans",
  investments: "Investment Overview",
  alternatives: "Alternatives",
  performance: "Performance",
  liquidity: "Liquidity Planning",
  ips: "IPS Monitor",
  succession: "Succession & Estate",
  philanthropy: "Philanthropy",
  vault: "Document Vault",
  audit: "Audit Trail",
  members: "Household Books",
  mem_001: "Robert Hartwell",
  mem_002: "Margaret Hartwell",
  mem_003: "Emma Hartwell",
  mem_004: "James Hartwell",
  "trust-allocation": "Trust Distribution Manager",
  "wealth-statement": "Consolidated Wealth Statement",
};

/** Family Office: path segment → section name for breadcrumb "Dashboard / Section / Page" */
const FAMILY_SECTION_BY_SEGMENT: Record<string, string> = {
  dashboard: "Overview",
  "net-worth": "Overview",
  entities: "Entities & Structure",
  ledger: "Entities & Structure",
  intercompany: "Entities & Structure",
  members: "Entities & Structure",
  mem_001: "Entities & Structure",
  mem_002: "Entities & Structure",
  mem_003: "Entities & Structure",
  mem_004: "Entities & Structure",
  "trust-allocation": "Entities & Structure",
  "wealth-statement": "Overview",
  "bill-pay": "Lifestyle & Household",
  payroll: "Lifestyle & Household",
  assets: "Lifestyle & Household",
  budget: "Lifestyle & Household",
  vendors: "Lifestyle & Household",
  tax: "Tax Intelligence",
  "tax-lots": "Tax Intelligence",
  "gains-loss": "Tax Intelligence",
  "k1-ingestion": "Tax Intelligence",
  compliance: "Tax Intelligence",
  prl: "Tax Intelligence",
  investments: "Investments",
  alternatives: "Investments",
  performance: "Investments",
  liquidity: "Investments",
  ips: "Investments",
  reports: "Governance",
  succession: "Governance",
  philanthropy: "Governance",
  vault: "Governance",
  audit: "Governance",
  settings: "Settings",
};

function getBreadcrumbs(pathname: string | null): string[] {
  const segments = pathname?.split("/").filter(Boolean) ?? [];
  if (pathname?.startsWith("/family") && segments.length >= 2) {
    const sectionSegment = segments[1];
    const section = FAMILY_SECTION_BY_SEGMENT[sectionSegment] ?? "Family Office";
    const pageLabel = SEGMENT_LABELS[sectionSegment] ?? sectionSegment;
    if (sectionSegment === "dashboard") return ["Dashboard", pageLabel];
    if (segments.length > 2 && segments[2] !== sectionSegment) {
      const subLabel = SEGMENT_LABELS[segments[2]] ?? segments[2];
      return ["Dashboard", section, subLabel];
    }
    return ["Dashboard", section, pageLabel];
  }
  return segments.length ? segments.map((s) => SEGMENT_LABELS[s] ?? s) : ["Dashboard"];
}

export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const breadcrumbs = getBreadcrumbs(pathname);
  const isDocumentReviewPage = pathname?.match(/^\/documents\/[^/]+$/);

  return (
    <RoleProvider>
      <ToastProvider>
        <SearchProvider>
          <TeamProvider>
            <ChatProvider>
              {isDocumentReviewPage ? (
                <div className="flex min-h-screen flex-col">
                  {children}
                </div>
              ) : (
                <AppShellContent breadcrumbs={breadcrumbs}>
                  {children}
                </AppShellContent>
              )}
              {!isDocumentReviewPage && <FloatingChat />}
              <GlobalSearch />
            </ChatProvider>
          </TeamProvider>
        </SearchProvider>
      </ToastProvider>
    </RoleProvider>
  );
}

function AppShellContent({
  children,
  breadcrumbs,
}: {
  children: React.ReactNode;
  breadcrumbs: string[];
}) {
  const pathname = usePathname();
  const { role } = useRole();
  const isFamilyOfficeArea = pathname?.startsWith("/family");
  const showFamilySidebar = role === "FAMILY_OFFICE_OWNER" || isFamilyOfficeArea;

  return (
    <div className="flex min-h-screen bg-background">
      <div className="wyzer-print-hide flex min-h-screen flex-col bg-white shrink-0">{showFamilySidebar ? <FamilySidebar /> : <Sidebar />}</div>
      <div className="flex flex-1 flex-col min-w-0">
        <div className="wyzer-print-hide">
          <TopBar breadcrumbs={breadcrumbs} />
        </div>
        <div className="flex-1 overflow-auto wyzer-print-content">
          {children}
        </div>
      </div>
    </div>
  );
}
