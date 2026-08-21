/**
 * Family Office sidebar navigation structure.
 * Used when role === FAMILY_OFFICE_OWNER.
 */

export type FamilyNavItem = {
  label: string;
  href: string;
  icon: string; // Lucide icon name
  /** Show 1px divider (e.g. #1E293B) before this item */
  dividerBefore?: boolean;
  /** Indented member links under this item (e.g. Household Books) */
  children?: { memberId: string; label: string; href: string }[];
};

export type FamilyNavSection = {
  title: string;
  items: FamilyNavItem[];
};

/** Member avatar colors for Household Books (used in sidebar and elsewhere) */
export const FAMILY_MEMBER_COLORS: Record<string, { color: string; initials: string }> = {
  mem_001: { color: "#1E3A5F", initials: "RH" },   // Robert Hartwell — Deep Blue
  mem_002: { color: "#7C2D51", initials: "MH" },   // Margaret Hartwell — Deep Rose
  mem_003: { color: "#1F5C3A", initials: "EH" },   // Emma Hartwell — Forest Green
  mem_004: { color: "#7C4A1E", initials: "JH" },   // James Hartwell — Deep Amber
};

export const FAMILY_NAV_SECTIONS: FamilyNavSection[] = [
  {
    title: "Overview",
    items: [
      { label: "Family Dashboard", href: "/family/dashboard", icon: "LayoutDashboard" },
      { label: "Net Worth", href: "/family/net-worth", icon: "TrendingUp" },
    ],
  },
  {
    title: "Entities & Structure",
    items: [
      { label: "Entity Registry", href: "/family/entities", icon: "Network" },
      { label: "Consolidated Ledger", href: "/family/ledger", icon: "BookOpen" },
      { label: "Intercompany", href: "/family/intercompany", icon: "ArrowLeftRight" },
      {
        label: "Household Books",
        href: "/family/members",
        icon: "BookUser",
        dividerBefore: true,
        children: [
          { memberId: "mem_001", label: "Robert Hartwell", href: "/family/members/mem_001" },
          { memberId: "mem_002", label: "Margaret Hartwell", href: "/family/members/mem_002" },
          { memberId: "mem_003", label: "Emma Hartwell", href: "/family/members/mem_003" },
          { memberId: "mem_004", label: "James Hartwell", href: "/family/members/mem_004" },
        ],
      },
    ],
  },
  {
    title: "Lifestyle & Household",
    items: [
      { label: "Bill Pay", href: "/family/bill-pay", icon: "Receipt" },
      { label: "Household Payroll", href: "/family/payroll", icon: "Users" },
      { label: "Personal Assets", href: "/family/assets", icon: "Landmark" },
      { label: "Budget vs. Actual", href: "/family/budget", icon: "PieChart" },
      { label: "Vendors & 1099s", href: "/family/vendors", icon: "Building2" },
    ],
  },
  {
    title: "Tax Intelligence",
    items: [
      { label: "Tax Dashboard", href: "/family/tax", icon: "Calculator" },
      { label: "Tax Lot Manager", href: "/family/tax-lots", icon: "Table2" },
      { label: "Capital Gains/Loss", href: "/family/gains-loss", icon: "BarChart3" },
      { label: "K-1 & T3 Ingestion", href: "/family/k1-ingestion", icon: "FileText" },
      { label: "Cross-Border Compliance", href: "/family/compliance", icon: "Globe" },
      { label: "Prescribed Rate Loans", href: "/family/prl", icon: "Percent" },
    ],
  },
  {
    title: "Investments",
    items: [
      { label: "Investment Overview", href: "/family/investments", icon: "LineChart" },
      { label: "Alternatives", href: "/family/alternatives", icon: "Layers" },
      { label: "Performance", href: "/family/performance", icon: "Activity" },
      { label: "Liquidity Planning", href: "/family/liquidity", icon: "Droplets" },
      { label: "IPS Monitor", href: "/family/ips", icon: "Shield" },
    ],
  },
  {
    title: "Governance",
    items: [
      { label: "Council Reports", href: "/family/reports", icon: "FileStack" },
      { label: "Succession & Estate", href: "/family/succession", icon: "GitBranch" },
      { label: "Philanthropy", href: "/family/philanthropy", icon: "Heart" },
      { label: "Document Vault", href: "/family/vault", icon: "Archive" },
      { label: "Audit Trail", href: "/family/audit", icon: "ClipboardList" },
    ],
  },
];

export const FAMILY_NAV_BOTTOM: FamilyNavItem = {
  label: "Settings",
  href: "/family/settings",
  icon: "Settings",
};
