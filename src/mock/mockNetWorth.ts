/**
 * Mock data for Net Worth page (/family/net-worth).
 * All amounts in CAD equivalent for consolidated view.
 */

export interface NetWorthMonth {
  month: string;
  value: number;
  label: string;
}

/** YTD: Jan–Mar 2026 */
export const MOCK_NET_WORTH_YTD: NetWorthMonth[] = [
  { month: "2026-01", value: 44_200_000, label: "January 2026" },
  { month: "2026-02", value: 45_100_000, label: "February 2026" },
  { month: "2026-03", value: 46_800_000, label: "March 2026" },
  { month: "2026-04", value: 47_500_000, label: "March 1, 2026" },
];

/** 1M, 3M, 6M, 1Y, 3Y - same shape, different lengths */
function makeTrend(months: number, startValue: number, endValue: number): NetWorthMonth[] {
  const result: NetWorthMonth[] = [];
  const step = (endValue - startValue) / (months - 1);
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const value = Math.round(startValue + step * (months - 1 - i) + (Math.random() - 0.5) * 100_000);
    result.push({
      month: d.toISOString().slice(0, 7),
      value,
      label: d.toLocaleDateString("en-CA", { month: "long", year: "numeric" }),
    });
  }
  return result;
}

export const MOCK_NET_WORTH_1M = makeTrend(4, 46_800_000, 47_500_000);
export const MOCK_NET_WORTH_3M = makeTrend(3, 45_100_000, 47_500_000);
export const MOCK_NET_WORTH_6M = makeTrend(6, 43_200_000, 47_500_000);
export const MOCK_NET_WORTH_1Y = makeTrend(12, 42_000_000, 47_500_000);
export const MOCK_NET_WORTH_3Y = makeTrend(12, 38_000_000, 47_500_000); // show 12 points for 3Y

export interface DonutItem {
  name: string;
  value: number;
  percent: number;
  color: string;
}

export const MOCK_ENTITY_DONUT: DonutItem[] = [
  { name: "Hartwell Holdings Inc.", value: 22_100_000, percent: 47, color: "#1D4ED8" },
  { name: "Hartwell Family Trust", value: 14_200_000, percent: 30, color: "#7C3AED" },
  { name: "RH Real Estate LP", value: 7_500_000, percent: 16, color: "#0D9488" },
  { name: "RH US Holdings LLC", value: 3_100_000, percent: 6, color: "#D97706" },
  { name: "Hartwell Foundation", value: 2_100_000, percent: 4, color: "#059669" },
  { name: "Hartwell 2024 Trust", value: 1_800_000, percent: 4, color: "#6366F1" },
  { name: "RH Mexico Property LLC", value: 1_200_000, percent: 2, color: "#84CC16" },
  { name: "Personal / Lifestyle", value: 1_600_000, percent: 3, color: "#64748B" },
];

export const MOCK_ASSET_CLASS_DONUT: DonutItem[] = [
  { name: "Public Equities", value: 18_200_000, percent: 38, color: "#1D4ED8" },
  { name: "Private Equity", value: 9_800_000, percent: 21, color: "#4F46E5" },
  { name: "Real Estate", value: 8_700_000, percent: 18, color: "#0D9488" },
  { name: "Fixed Income", value: 5_400_000, percent: 11, color: "#16A34A" },
  { name: "Cash & Equivalents", value: 4_100_000, percent: 9, color: "#D97706" },
  { name: "Other / Personal", value: 1_300_000, percent: 3, color: "#6B7280" },
];

export const MOCK_CURRENCY_DONUT: DonutItem[] = [
  { name: "CAD", value: 31_400_000, percent: 66, color: "#DC2626" },
  { name: "USD", value: 14_800_000, percent: 31, color: "#2563EB" },
  { name: "MXN", value: 1_300_000, percent: 3, color: "#16A34A" },
];

export type BalanceSheetRowType = "section" | "subtotal" | "total";

export interface BalanceSheetRow {
  id: string;
  label: string;
  amount: number;
  level: 0 | 1 | 2; // 0=category, 1=line item, 2=sub
  type: BalanceSheetRowType;
  drilldownId?: string; // for line items that open drill-down
}

export const MOCK_BALANCE_SHEET: BalanceSheetRow[] = [
  { id: "a1", label: "ASSETS", amount: 0, level: 0, type: "section" },
  { id: "a2", label: "Current Assets", amount: 0, level: 1, type: "section" },
  { id: "a3", label: "Cash & Cash Equivalents", amount: 4_100_000, level: 2, type: "subtotal", drilldownId: "cash" },
  { id: "a4", label: "Accounts Receivable", amount: 284_000, level: 2, type: "subtotal", drilldownId: "ar" },
  { id: "a5", label: "Prepaid & Other Current", amount: 42_000, level: 2, type: "subtotal", drilldownId: "prepaid" },
  { id: "a6", label: "Total Current Assets", amount: 4_426_000, level: 1, type: "total" },
  { id: "a7", label: "Investment Assets", amount: 0, level: 1, type: "section" },
  { id: "a8", label: "Public Securities (at FMV)", amount: 18_200_000, level: 2, type: "subtotal", drilldownId: "public" },
  { id: "a9", label: "Private Equity (at cost)", amount: 9_800_000, level: 2, type: "subtotal", drilldownId: "pe" },
  { id: "a10", label: "Real Estate Holdings", amount: 8_700_000, level: 2, type: "subtotal", drilldownId: "re" },
  { id: "a11", label: "Fixed Income", amount: 5_400_000, level: 2, type: "subtotal", drilldownId: "fi" },
  { id: "a12", label: "Total Investment Assets", amount: 42_100_000, level: 1, type: "total" },
  { id: "a13", label: "Other Assets", amount: 0, level: 1, type: "section" },
  { id: "a14", label: "Personal Assets (art, etc.)", amount: 840_000, level: 2, type: "subtotal", drilldownId: "other" },
  { id: "a15", label: "Loans Receivable", amount: 420_000, level: 2, type: "subtotal", drilldownId: "loans" },
  { id: "a16", label: "Other", amount: 134_000, level: 2, type: "subtotal", drilldownId: "other2" },
  { id: "a17", label: "Total Other Assets", amount: 1_394_000, level: 1, type: "total" },
  { id: "a18", label: "TOTAL ASSETS", amount: 47_920_000, level: 0, type: "total" },
  { id: "l1", label: "LIABILITIES", amount: 0, level: 0, type: "section" },
  { id: "l2", label: "Current Liabilities", amount: 0, level: 1, type: "section" },
  { id: "l3", label: "Accounts Payable", amount: 127_000, level: 2, type: "subtotal", drilldownId: "ap" },
  { id: "l4", label: "Accrued Liabilities", amount: 84_000, level: 2, type: "subtotal", drilldownId: "accrued" },
  { id: "l5", label: "Current Portion - Debt", amount: 210_000, level: 2, type: "subtotal", drilldownId: "debt" },
  { id: "l6", label: "Long-Term Liabilities", amount: 0, level: 1, type: "section" },
  { id: "l7", label: "Mortgages Payable", amount: 0, level: 2, type: "subtotal" },
  { id: "l8", label: "Deferred Tax Liability", amount: 0, level: 2, type: "subtotal" },
  { id: "l9", label: "TOTAL LIABILITIES", amount: 421_000, level: 0, type: "total" },
  { id: "nw", label: "NET WORTH (TOTAL ASSETS - LIABILITIES)", amount: 47_499_000, level: 0, type: "total" },
];

export interface DrilldownRow {
  entity: string;
  amount: number;
  percent: number;
}

const DRILLDOWN_ENTITIES = [
  "Hartwell Holdings Inc.",
  "Hartwell Family Trust",
  "RH Real Estate LP",
  "RH US Holdings LLC",
  "Hartwell Foundation",
  "Hartwell 2024 Trust",
  "RH Mexico Property LLC",
  "Personal / Lifestyle",
];

/** Mock % split per line (deterministic). Sums to 100. */
const DRILLDOWN_PERCENTS: Record<string, number[]> = {
  cash: [28, 22, 8, 12, 6, 5, 4, 15],
  ar: [35, 25, 10, 8, 5, 7, 3, 7],
  prepaid: [20, 15, 15, 15, 10, 10, 10, 5],
  public: [40, 30, 10, 8, 4, 4, 2, 2],
  pe: [45, 25, 12, 10, 3, 2, 2, 1],
  re: [15, 20, 35, 15, 5, 5, 3, 2],
  fi: [25, 30, 15, 12, 8, 5, 3, 2],
  other: [0, 0, 0, 0, 0, 0, 0, 100],
  loans: [30, 20, 15, 10, 10, 8, 5, 2],
  other2: [15, 15, 15, 15, 15, 10, 10, 5],
  ap: [25, 20, 15, 12, 10, 8, 5, 5],
  accrued: [20, 20, 20, 15, 10, 8, 4, 3],
  debt: [30, 25, 15, 10, 8, 5, 4, 3],
};

export function getDrilldownForLine(drilldownId: string): DrilldownRow[] {
  const total = MOCK_BALANCE_SHEET.find((r) => r.drilldownId === drilldownId)?.amount ?? 0;
  const percents = DRILLDOWN_PERCENTS[drilldownId] ?? [12, 12, 13, 13, 12, 13, 12, 13];
  let remainder = total;
  const amounts: number[] = [];
  for (let i = 0; i < DRILLDOWN_ENTITIES.length; i++) {
    const pct = percents[i] ?? 12;
    const amt = i === DRILLDOWN_ENTITIES.length - 1 ? remainder : Math.round((total * pct) / 100);
    amounts.push(amt);
    remainder -= amt;
  }
  if (remainder !== 0) amounts[amounts.length - 1] += remainder;
  return DRILLDOWN_ENTITIES.map((entity, i) => ({
    entity,
    amount: amounts[i] ?? 0,
    percent: total > 0 ? Math.round(((amounts[i] ?? 0) / total) * 100) : 0,
  }));
}
