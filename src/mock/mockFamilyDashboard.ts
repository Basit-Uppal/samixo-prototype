/**
 * Mock data for Family Dashboard at /family/dashboard
 */

export interface NetWorthDay {
  date: string;
  value: number;
}

/** Last 30 days net worth (CAD) - trending up with noise */
export const MOCK_NET_WORTH_30D: NetWorthDay[] = (() => {
  const base = 46_800_000;
  const result: NetWorthDay[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const noise = (Math.random() - 0.5) * 80_000;
    const trend = (29 - i) * 23_000;
    result.push({
      date: d.toISOString().slice(0, 10),
      value: Math.round(base + trend + noise),
    });
  }
  return result;
})();

export interface EntityBreakdownItem {
  name: string;
  value: number;
  percent: number;
}

export const MOCK_ENTITY_BREAKDOWN: EntityBreakdownItem[] = [
  { name: "Hartwell Holdings Inc.", value: 22_100_000, percent: 47 },
  { name: "Hartwell Family Trust", value: 14_200_000, percent: 30 },
  { name: "RH Real Estate LP", value: 7_500_000, percent: 16 },
  { name: "Hartwell Foundation", value: 2_100_000, percent: 4 },
  { name: "Personal / Lifestyle", value: 1_600_000, percent: 3 },
];

export interface FamilyEntityRow {
  id: string;
  name: string;
  type: string;
  jurisdiction: string;
  netAssets: number;
  ytdReturn: string | null;
  cashBalance: number;
  openItems: number;
  status: string;
}

export const MOCK_ENTITIES: FamilyEntityRow[] = [
  { id: "e1", name: "Hartwell Holdings Inc.", type: "Holdco", jurisdiction: "Ontario", netAssets: 22_100_000, ytdReturn: "+5.8%", cashBalance: 1_200_000, openItems: 2, status: "Active" },
  { id: "e2", name: "Hartwell Family Trust", type: "Trust", jurisdiction: "Ontario", netAssets: 14_200_000, ytdReturn: "+6.4%", cashBalance: 890_000, openItems: 1, status: "Active" },
  { id: "e3", name: "RH Real Estate LP", type: "LP", jurisdiction: "Ontario", netAssets: 7_500_000, ytdReturn: "+8.1%", cashBalance: 220_000, openItems: 3, status: "Active" },
  { id: "e4", name: "RH US Holdings LLC", type: "LLC", jurisdiction: "Delaware", netAssets: 3_100_000, ytdReturn: "+4.2%", cashBalance: 180_000, openItems: 0, status: "Active" },
  { id: "e5", name: "Hartwell Foundation", type: "Found.", jurisdiction: "Federal", netAssets: 2_100_000, ytdReturn: "+3.9%", cashBalance: 340_000, openItems: 1, status: "Active" },
  { id: "e6", name: "Hartwell 2024 Trust", type: "Trust", jurisdiction: "Ontario", netAssets: 1_800_000, ytdReturn: "+5.1%", cashBalance: 95_000, openItems: 0, status: "Active" },
  { id: "e7", name: "RH Mexico Property LLC", type: "LLC", jurisdiction: "Mexico", netAssets: 1_200_000, ytdReturn: null, cashBalance: 42_000, openItems: 1, status: "Active" },
  { id: "e8", name: "Personal / Lifestyle", type: "Personal", jurisdiction: "—", netAssets: 1_600_000, ytdReturn: null, cashBalance: 210_000, openItems: 5, status: "Active" },
];

export interface AgentRunItem {
  id: string;
  name: string;
  status: "Complete" | "Needs Review" | "Running";
  timeAgo: string;
}

export const MOCK_AGENT_RUNS: AgentRunItem[] = [
  { id: "a1", name: "Alternatives Ingestion Agent", status: "Complete", timeAgo: "1h ago" },
  { id: "a2", name: "K-1 Extraction Agent", status: "Needs Review", timeAgo: "2h ago" },
  { id: "a3", name: "Intercompany Reconciliation", status: "Complete", timeAgo: "5h ago" },
  { id: "a4", name: "Tax Lot Update Agent", status: "Running", timeAgo: "now" },
  { id: "a5", name: "Bill Pay Matching Agent", status: "Complete", timeAgo: "8h ago" },
];

export interface UpcomingObligation {
  id: string;
  date: string;
  label: string;
  amount: number;
  action: string;
}

export const MOCK_OBLIGATIONS: UpcomingObligation[] = [
  { id: "o1", date: "Mar 5", label: "Bill Pay — Property Management", amount: 8400, action: "Pay" },
  { id: "o2", date: "Mar 10", label: "Household Payroll Run", amount: 24200, action: "Process" },
  { id: "o3", date: "Mar 15", label: "Q1 Estimated Tax — Federal", amount: 52000, action: "Schedule" },
  { id: "o4", date: "Mar 15", label: "Q1 Estimated Tax — Provincial", amount: 26000, action: "Schedule" },
  { id: "o5", date: "Mar 15", label: "Capital Call — Blackstone RE", amount: 250000, action: "Approve" },
  { id: "o6", date: "Mar 20", label: "Vendor Invoice — Crestwood Maint", amount: 3200, action: "Review" },
  { id: "o7", date: "Mar 28", label: "Prescribed Rate Loan Interest", amount: 1840, action: "Pay" },
];

export interface GainsByEntity {
  entity: string;
  value: number;
}

export const MOCK_GAINS_BY_ENTITY: GainsByEntity[] = [
  { entity: "Hartwell Holdings", value: 120000 },
  { entity: "Family Trust", value: 68000 },
  { entity: "RH Real Estate LP", value: 42000 },
  { entity: "RH US LLC", value: 22000 },
  { entity: "Foundation", value: 10000 },
];
