/**
 * Page-specific quick pills for AI Assistant on Family Office routes.
 * Key = pathname (e.g. /family/dashboard). Pills pre-fill the chat input when clicked.
 * For /family/members/:id, tab query param selects tab-specific pills.
 */
export const FAMILY_AI_PILLS: Record<string, string[]> = {
  "/family/dashboard": ["Net Worth", "Tax Position", "Capital Calls", "Bills"],
  "/family/entities": ["Add Entity", "Entity Structure", "Intercompany"],
  "/family/tax": ["Capital Gains", "K-1 Status", "Tax Calendar"],
  "/family/investments": ["Performance", "Rebalancing", "Capital Calls"],
  "/family/reports": ["Generate Report", "Q1 Summary", "Tax Overview"],
  "/family/vault": ["Search Docs", "Expiring Soon", "Upload"],
  "/family/net-worth": ["Net Worth", "By Entity", "Balance Sheet"],
  "/family/ledger": ["Journal Entry", "Search Transactions", "By Entity"],
  "/family/intercompany": ["IC Loans", "Eliminations", "Record Transaction"],
  "/family/bill-pay": ["Pending Bills", "Due This Week", "Approve"],
  "/family/payroll": ["Run Payroll", "Staff Directory", "Tax Remittances"],
  "/family/assets": ["Add Asset", "Appraisal", "Insurance"],
  "/family/budget": ["Budget vs Actual", "Spend Alert", "By Category"],
  "/family/vendors": ["1099 Status", "Missing W-9", "Add Vendor"],
  "/family/tax-lots": ["Harvest Opportunities", "Record Disposition", "By Entity"],
  "/family/gains-loss": ["Realized Gains", "Unrealized", "Projected Tax"],
  "/family/k1-ingestion": ["Extract K-1", "Review", "Post to GL"],
  "/family/compliance": ["Deadlines", "T1135", "FBAR"],
  "/family/prl": ["PRL Interest", "Record Payment", "New PRL"],
  "/family/alternatives": ["Capital Calls", "NAV Update", "By Manager"],
  "/family/performance": ["TWR", "Attribution", "By Entity"],
  "/family/liquidity": ["Cash Needs", "Obligations", "By Entity"],
  "/family/ips": ["Compliance", "Drift", "Rebalance"],
  "/family/succession": ["Estate Freeze", "Beneficiaries", "Gift Tracking"],
  "/family/philanthropy": ["Grants", "DAF", "Min Distribution"],
  "/family/members": ["Income Summary", "Trust Allocation", "Tax Saving", "Wealth Statement", "Add Income Entry"],
  "/family/members/trust-allocation": ["Optimize Allocation", "Tax Saving", "Generate Resolution", "Retained Income Risk"],
  "/family/wealth-statement": ["Print Statement", "Income by Member", "Tax Summary", "Compare to Prior Period"],
};

/** Pills for /family/members/:id by tab */
export const FAMILY_MEMBER_TAB_PILLS: Record<string, string[]> = {
  "income-ledger": ["Record Dividend", "Record Salary", "Record Trust Income", "Tax Breakdown", "View Slips"],
  "tax-position": ["Est. Tax Owing", "Installment Schedule", "RRSP Room", "TFSA Room"],
  "optimizer": ["Optimal Mix", "Compare Scenarios", "Run Calculation"],
};

export function getPillsForPath(pathname: string | null, tab?: string | null): string[] | undefined {
  if (!pathname) return undefined;
  if (pathname === "/family/members" || pathname === "/family/wealth-statement") return FAMILY_AI_PILLS[pathname];
  if (pathname === "/family/members/trust-allocation") return FAMILY_AI_PILLS[pathname];
  if (pathname.match(/^\/family\/members\/mem_\d+$/)) {
    if (tab && FAMILY_MEMBER_TAB_PILLS[tab]) return FAMILY_MEMBER_TAB_PILLS[tab];
    return FAMILY_MEMBER_TAB_PILLS["income-ledger"];
  }
  return FAMILY_AI_PILLS[pathname];
}
