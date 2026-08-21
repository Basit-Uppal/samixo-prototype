/**
 * Mock investment data: portfolio, alternatives, IPS, performance, liquidity.
 */

export interface PortfolioAllocation {
  value: number;
  target: number;
  actual: number;
}

export interface PortfolioManager {
  name: string;
  aum: number;
  ytdReturn: number;
}

export interface MockPortfolio {
  totalFMV: number;
  asOfDate: string;
  ytdReturn: number;
  benchmarkReturn: number;
  benchmarkName: string;
  allocation: {
    publicEquities: PortfolioAllocation;
    privateEquity: PortfolioAllocation;
    realEstate: PortfolioAllocation;
    fixedIncome: PortfolioAllocation;
  };
  managers: PortfolioManager[];
}

export const MOCK_PORTFOLIO: MockPortfolio = {
  totalFMV: 42_100_000,
  asOfDate: "2026-03-01",
  ytdReturn: 6.2,
  benchmarkReturn: 5.8,
  benchmarkName: "60/40 Blended (MSCI/Bloomberg)",
  allocation: {
    publicEquities: { value: 18_200_000, target: 40, actual: 43.2 },
    privateEquity: { value: 9_800_000, target: 25, actual: 23.3 },
    realEstate: { value: 8_700_000, target: 20, actual: 20.7 },
    fixedIncome: { value: 5_400_000, target: 15, actual: 12.8 },
  },
  managers: [
    { name: "RBC Dominion Securities", aum: 14_200_000, ytdReturn: 5.8 },
    { name: "TD Wealth Private", aum: 8_400_000, ytdReturn: 6.4 },
    { name: "Northleaf Capital", aum: 9_800_000, ytdReturn: 8.2 },
    { name: "Slate Asset Mgmt (RE)", aum: 8_700_000, ytdReturn: 9.1 },
    { name: "In-house (Fixed Income)", aum: 1_000_000, ytdReturn: 3.2 },
  ],
};

export interface CapitalCallInfo {
  amount: number;
  date: string;
  notice: string;
}

export interface AlternativeInvestment {
  id: string;
  name: string;
  manager: string;
  type: string;
  entityId: string;
  entityName?: string;
  commitment: number;
  funded: number;
  unfunded: number;
  nav: number;
  moic: number;
  irr: number;
  vintage: number;
  status: string;
  nextCapitalCall: CapitalCallInfo | null;
  latestDocument?: string;
  k1Status?: string;
}

export const MOCK_ALTERNATIVES: AlternativeInvestment[] = [
  { id: "alt_001", name: "Northleaf PE Fund III", manager: "Northleaf Capital Partners", type: "Private Equity", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", commitment: 5_000_000, funded: 3_800_000, unfunded: 1_200_000, nav: 4_840_000, moic: 1.27, irr: 18.4, vintage: 2021, status: "Active", nextCapitalCall: { amount: 400_000, date: "2026-03-15", notice: "received" }, latestDocument: "Northleaf_Q4_2025_NAV.pdf", k1Status: "Received" },
  { id: "alt_002", name: "Blackstone Real Estate Fund III", manager: "Blackstone", type: "Real Estate", entityId: "ent_002", entityName: "Hartwell Family Trust", commitment: 3_000_000, funded: 2_500_000, unfunded: 500_000, nav: 2_820_000, moic: 1.13, irr: 12.1, vintage: 2020, status: "Active", nextCapitalCall: { amount: 250_000, date: "2026-03-15", notice: "received" }, latestDocument: "Blackstone_Q4_2025.pdf", k1Status: "Pending" },
  { id: "alt_003", name: "Cedar Hill Co-Investment", manager: "Cedar Hill Capital", type: "Co-Investment", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", commitment: 1_500_000, funded: 1_500_000, unfunded: 0, nav: 1_840_000, moic: 1.23, irr: 22.0, vintage: 2022, status: "Active", nextCapitalCall: null, k1Status: "Received" },
  { id: "alt_004", name: "Brookfield Infrastructure IV", manager: "Brookfield", type: "Infrastructure", entityId: "ent_002", entityName: "Hartwell Family Trust", commitment: 2_000_000, funded: 1_200_000, unfunded: 800_000, nav: 1_180_000, moic: 0.98, irr: -2.1, vintage: 2023, status: "Active", nextCapitalCall: { amount: 200_000, date: "2026-04-01", notice: "pending" }, k1Status: "N/A" },
  { id: "alt_005", name: "Timberland LP", manager: "Forest Capital", type: "Other", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", commitment: 800_000, funded: 640_000, unfunded: 160_000, nav: 720_000, moic: 1.13, irr: 8.5, vintage: 2019, status: "Harvesting", nextCapitalCall: null },
  { id: "alt_006", name: "Hedge Fund Alpha", manager: "Alpha Partners", type: "Hedge Fund", entityId: "ent_002", entityName: "Hartwell Family Trust", commitment: 2_000_000, funded: 2_000_000, unfunded: 0, nav: 2_240_000, moic: 1.12, irr: 6.2, vintage: 2020, status: "Active", nextCapitalCall: null },
  { id: "alt_007", name: "Northleaf PE Fund II", manager: "Northleaf Capital", type: "Private Equity", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", commitment: 3_000_000, funded: 3_000_000, unfunded: 0, nav: 4_100_000, moic: 1.37, irr: 15.2, vintage: 2018, status: "Harvesting", nextCapitalCall: null },
  { id: "alt_008", name: "Slate Office REIT", manager: "Slate Asset Mgmt", type: "Real Estate", entityId: "ent_003", entityName: "RH Real Estate LP", commitment: 1_100_000, funded: 1_100_000, unfunded: 0, nav: 1_100_000, moic: 1.0, irr: 0, vintage: 2024, status: "Active", nextCapitalCall: null },
];

export interface MockIPS {
  uploadedAt: string;
  documentName: string;
  targetAllocations: Record<string, number>;
  driftThreshold: number;
  restrictions: string[];
  reviewFrequency: string;
  lastReviewed: string;
  nextReview: string;
}

export const MOCK_IPS: MockIPS = {
  uploadedAt: "2025-09-01",
  documentName: "Hartwell Family IPS v3.pdf",
  targetAllocations: {
    publicEquities: 40,
    privateEquity: 25,
    realEstate: 20,
    fixedIncome: 15,
  },
  driftThreshold: 5,
  restrictions: [
    "No tobacco or arms sector exposure",
    "ESG minimum score: 60/100 for public equities",
    "Max 30% in any single manager",
    "No leverage above 1.5x at portfolio level",
  ],
  reviewFrequency: "Annual",
  lastReviewed: "2025-09-01",
  nextReview: "2026-09-01",
};

/** Monthly cumulative return for portfolio vs benchmark (for line chart) */
export const MOCK_PERFORMANCE_MONTHLY = [
  { month: "Jan 2025", portfolio: 0.2, benchmark: 0.1 },
  { month: "Feb 2025", portfolio: 0.8, benchmark: 0.7 },
  { month: "Mar 2025", portfolio: 1.2, benchmark: 1.0 },
  { month: "Apr 2025", portfolio: 1.5, benchmark: 1.4 },
  { month: "May 2025", portfolio: 2.1, benchmark: 1.9 },
  { month: "Jun 2025", portfolio: 2.8, benchmark: 2.5 },
  { month: "Jul 2025", portfolio: 3.2, benchmark: 2.8 },
  { month: "Aug 2025", portfolio: 3.5, benchmark: 3.0 },
  { month: "Sep 2025", portfolio: 3.0, benchmark: 2.6 },
  { month: "Oct 2025", portfolio: 3.8, benchmark: 3.4 },
  { month: "Nov 2025", portfolio: 4.5, benchmark: 4.0 },
  { month: "Dec 2025", portfolio: 5.2, benchmark: 4.8 },
  { month: "Jan 2026", portfolio: 5.5, benchmark: 5.0 },
  { month: "Feb 2026", portfolio: 5.9, benchmark: 5.4 },
  { month: "Mar 2026", portfolio: 6.2, benchmark: 5.8 },
];

export interface LiquidityObligation {
  id: string;
  dueDate: string;
  obligation: string;
  amount: number;
  entity: string;
  type: string;
  status: string;
}

export const MOCK_LIQUIDITY_OBLIGATIONS: LiquidityObligation[] = [
  { id: "liq_001", dueDate: "2026-03-15", obligation: "Northleaf PE Fund III — Capital Call", amount: 400_000, entity: "Hartwell Holdings Inc.", type: "Capital Call", status: "Pending" },
  { id: "liq_002", dueDate: "2026-03-15", obligation: "Blackstone RE Fund III — Capital Call", amount: 250_000, entity: "Hartwell Family Trust", type: "Capital Call", status: "Pending" },
  { id: "liq_003", dueDate: "2026-03-15", obligation: "Q1 Federal Estimated Tax", amount: 52_000, entity: "Hartwell Holdings", type: "Tax Payment", status: "Scheduled" },
  { id: "liq_004", dueDate: "2026-03-28", obligation: "Household Payroll", amount: 24_200, entity: "Personal", type: "Payroll", status: "Scheduled" },
  { id: "liq_005", dueDate: "2026-04-01", obligation: "Brookfield Infrastructure — Capital Call", amount: 200_000, entity: "Hartwell Family Trust", type: "Capital Call", status: "Pending" },
  { id: "liq_006", dueDate: "2026-04-15", obligation: "Bill Pay — Property Mgmt", amount: 8_400, entity: "RH Real Estate LP", type: "Bill Pay", status: "Pending" },
];

export interface LiquidityByEntity {
  entityId: string;
  entityName: string;
  cashAndEquivalents: number;
  publicSecuritiesLiquid: number;
  fixedIncomeLiquid: number;
  totalLiquid: number;
  obligations30Day: number;
  surplusDeficit: number;
}

export const MOCK_LIQUIDITY_BY_ENTITY: LiquidityByEntity[] = [
  { entityId: "ent_001", entityName: "Hartwell Holdings Inc.", cashAndEquivalents: 1_200_000, publicSecuritiesLiquid: 8_000_000, fixedIncomeLiquid: 1_500_000, totalLiquid: 10_700_000, obligations30Day: 452_000, surplusDeficit: 10_248_000 },
  { entityId: "ent_002", entityName: "Hartwell Family Trust", cashAndEquivalents: 890_000, publicSecuritiesLiquid: 4_200_000, fixedIncomeLiquid: 800_000, totalLiquid: 5_890_000, obligations30Day: 250_000, surplusDeficit: 5_640_000 },
  { entityId: "ent_003", entityName: "RH Real Estate LP", cashAndEquivalents: 220_000, publicSecuritiesLiquid: 0, fixedIncomeLiquid: 0, totalLiquid: 220_000, obligations30Day: 258_400, surplusDeficit: -38_400 },
  { entityId: "ent_008", entityName: "Personal / Lifestyle", cashAndEquivalents: 210_000, publicSecuritiesLiquid: 1_100_000, fixedIncomeLiquid: 0, totalLiquid: 1_310_000, obligations30Day: 24_200, surplusDeficit: 1_285_800 },
];

export const MOCK_LIQUIDITY_WATERFALL = {
  availableLiquid: 4_100_000,
  next30Days: 650_000,
  next31to60: 390_000,
  next61to90: 280_000,
  netAfter90: 2_780_000,
};

/** Performance attribution: by entity, asset class, manager */
export interface PerformanceRow {
  id: string;
  label: string;
  group: "total" | "entity" | "assetClass" | "manager";
  twr: number;
  mwr: number;
  benchmark: number;
  alpha: number;
  contributions: number;
  distributions: number;
  beginningNAV: number;
  endingNAV: number;
}

export const MOCK_PERFORMANCE_ATTRIBUTION: PerformanceRow[] = [
  { id: "perf_total", label: "TOTAL FAMILY PORTFOLIO", group: "total", twr: 6.2, mwr: 5.9, benchmark: 5.8, alpha: 0.4, contributions: 400_000, distributions: 120_000, beginningNAV: 39_600_000, endingNAV: 42_100_000 },
  { id: "perf_e1", label: "Hartwell Holdings", group: "entity", twr: 5.8, mwr: 5.5, benchmark: 5.8, alpha: 0, contributions: 400_000, distributions: 0, beginningNAV: 18_200_000, endingNAV: 19_200_000 },
  { id: "perf_e2", label: "Hartwell Family Trust", group: "entity", twr: 6.4, mwr: 6.1, benchmark: 5.8, alpha: 0.6, contributions: 0, distributions: 80_000, beginningNAV: 14_100_000, endingNAV: 15_000_000 },
  { id: "perf_e3", label: "RH Real Estate LP", group: "entity", twr: 9.1, mwr: 8.8, benchmark: 5.8, alpha: 3.3, contributions: 0, distributions: 40_000, beginningNAV: 7_400_000, endingNAV: 8_100_000 },
  { id: "perf_a1", label: "Public Equities", group: "assetClass", twr: 4.2, mwr: 4.0, benchmark: 5.0, alpha: -0.8, contributions: 0, distributions: 0, beginningNAV: 17_500_000, endingNAV: 18_200_000 },
  { id: "perf_a2", label: "Private Equity", group: "assetClass", twr: 8.2, mwr: 7.9, benchmark: 8.0, alpha: 0.2, contributions: 400_000, distributions: 120_000, beginningNAV: 9_200_000, endingNAV: 9_800_000 },
  { id: "perf_a3", label: "Real Estate", group: "assetClass", twr: 9.1, mwr: 8.9, benchmark: 7.5, alpha: 1.6, contributions: 0, distributions: 0, beginningNAV: 7_900_000, endingNAV: 8_700_000 },
  { id: "perf_a4", label: "Fixed Income", group: "assetClass", twr: 2.1, mwr: 2.0, benchmark: 2.5, alpha: -0.4, contributions: 0, distributions: 0, beginningNAV: 5_300_000, endingNAV: 5_400_000 },
  { id: "perf_m1", label: "RBC Dominion Securities", group: "manager", twr: 5.8, mwr: 5.6, benchmark: 5.8, alpha: 0, contributions: 0, distributions: 0, beginningNAV: 13_400_000, endingNAV: 14_200_000 },
  { id: "perf_m2", label: "Northleaf Capital", group: "manager", twr: 8.2, mwr: 7.9, benchmark: 8.0, alpha: 0.2, contributions: 400_000, distributions: 0, beginningNAV: 8_900_000, endingNAV: 9_800_000 },
  { id: "perf_m3", label: "Slate Asset Mgmt (RE)", group: "manager", twr: 9.1, mwr: 8.9, benchmark: 7.5, alpha: 1.6, contributions: 0, distributions: 0, beginningNAV: 7_900_000, endingNAV: 8_700_000 },
];

/** Allocation effect vs selection effect for bar chart */
export const MOCK_ATTRIBUTION_EFFECTS = [
  { assetClass: "Public Equities", allocationEffect: -0.2, selectionEffect: -0.6 },
  { assetClass: "Private Equity", allocationEffect: 0.1, selectionEffect: 0.1 },
  { assetClass: "Real Estate", allocationEffect: 0.0, selectionEffect: 1.6 },
  { assetClass: "Fixed Income", allocationEffect: -0.3, selectionEffect: -0.1 },
];

export interface IPSHistoryRow {
  version: string;
  uploadDate: string;
  keyChanges: string;
  uploadedBy: string;
}

export const MOCK_IPS_HISTORY: IPSHistoryRow[] = [
  { version: "v3", uploadDate: "2025-09-01", keyChanges: "Updated target allocations; added ESG minimum", uploadedBy: "Robert Hartwell" },
  { version: "v2", uploadDate: "2024-06-15", keyChanges: "Initial IPS; 60/40 benchmark", uploadedBy: "James Hartwell" },
];

export interface UpcomingCapitalCall {
  id: string;
  fundName: string;
  amount: number;
  dueDate: string;
  noticeStatus: string;
  entity: string;
  status: string;
}

export const MOCK_UPCOMING_CAPITAL_CALLS: UpcomingCapitalCall[] = [
  { id: "cc_001", fundName: "Northleaf PE Fund III", amount: 400_000, dueDate: "2026-03-15", noticeStatus: "Received", entity: "Hartwell Holdings Inc.", status: "Pending" },
  { id: "cc_002", fundName: "Blackstone Real Estate Fund III", amount: 250_000, dueDate: "2026-03-15", noticeStatus: "Received", entity: "Hartwell Family Trust", status: "Pending" },
];
