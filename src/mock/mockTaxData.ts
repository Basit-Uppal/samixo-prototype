/**
 * Mock tax intelligence data for /family/tax, tax-lots, gains-loss, k1-ingestion, prl, compliance.
 */

export interface TaxLot {
  id: string;
  security: string;
  ticker: string;
  assetClass: string;
  entityId: string;
  entityName: string;
  acquisitionDate: string;
  shares: number;
  costPerShare: number;
  totalCostACB: number;
  currentPrice: number;
  currentFMV: number;
  unrealizedGain: number;
  unrealizedGainPct: number;
  holdingPeriod: string;
  taxLotStatus: string;
  harvestFlag: boolean;
}

export const MOCK_TAX_LOTS: TaxLot[] = [
  { id: "lot_001", security: "Shopify Inc.", ticker: "SHOP.TO", assetClass: "Canadian Equities", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", acquisitionDate: "2022-03-15", shares: 500, costPerShare: 62.4, totalCostACB: 31200, currentPrice: 124.8, currentFMV: 62400, unrealizedGain: 31200, unrealizedGainPct: 100, holdingPeriod: "Long-term (>1yr)", taxLotStatus: "Open", harvestFlag: false },
  { id: "lot_002", security: "BlackRock iShares S&P 500 ETF", ticker: "XSP.TO", assetClass: "ETF", entityId: "ent_002", entityName: "Hartwell Family Trust", acquisitionDate: "2023-06-01", shares: 1000, costPerShare: 45.2, totalCostACB: 45200, currentPrice: 36.8, currentFMV: 36800, unrealizedGain: -8400, unrealizedGainPct: -18.6, holdingPeriod: "Long-term (>1yr)", taxLotStatus: "Open", harvestFlag: true },
  { id: "lot_003", security: "Royal Bank of Canada", ticker: "RY.TO", assetClass: "Canadian Equities", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", acquisitionDate: "2020-01-10", shares: 200, costPerShare: 98, totalCostACB: 19600, currentPrice: 142, currentFMV: 28400, unrealizedGain: 8800, unrealizedGainPct: 44.9, holdingPeriod: "Long-term (>1yr)", taxLotStatus: "Open", harvestFlag: false },
  { id: "lot_004", security: "Vanguard S&P 500 ETF", ticker: "VOO", assetClass: "US Equities", entityId: "ent_004", entityName: "RH US Holdings LLC", acquisitionDate: "2024-02-20", shares: 150, costPerShare: 420, totalCostACB: 63000, currentPrice: 445, currentFMV: 66750, unrealizedGain: 3750, unrealizedGainPct: 6, holdingPeriod: "Short-term (<1yr)", taxLotStatus: "Open", harvestFlag: false },
  { id: "lot_005", security: "Brookfield Corp", ticker: "BN.TO", assetClass: "Canadian Equities", entityId: "ent_002", entityName: "Hartwell Family Trust", acquisitionDate: "2021-11-05", shares: 400, costPerShare: 52, totalCostACB: 20800, currentPrice: 58, currentFMV: 23200, unrealizedGain: 2400, unrealizedGainPct: 11.5, holdingPeriod: "Long-term (>1yr)", taxLotStatus: "Open", harvestFlag: false },
  { id: "lot_006", security: "iShares Core MSCI EAFE", ticker: "IEFA", assetClass: "ETF", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", acquisitionDate: "2023-09-01", shares: 800, costPerShare: 68, totalCostACB: 54400, currentPrice: 62, currentFMV: 49600, unrealizedGain: -4800, unrealizedGainPct: -8.8, holdingPeriod: "Short-term (<1yr)", taxLotStatus: "Open", harvestFlag: true },
  { id: "lot_007", security: "Northleaf PE Fund III", ticker: "—", assetClass: "Private Equity", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", acquisitionDate: "2020-06-15", shares: 1000, costPerShare: 100, totalCostACB: 100000, currentPrice: 118, currentFMV: 118000, unrealizedGain: 18000, unrealizedGainPct: 18, holdingPeriod: "Long-term (>1yr)", taxLotStatus: "Open", harvestFlag: false },
  { id: "lot_008", security: "Cedar Hill Capital LP", ticker: "—", assetClass: "Private Equity", entityId: "ent_002", entityName: "Hartwell Family Trust", acquisitionDate: "2019-04-01", shares: 500, costPerShare: 200, totalCostACB: 100000, currentPrice: 185, currentFMV: 92500, unrealizedGain: -7500, unrealizedGainPct: -7.5, holdingPeriod: "Long-term (>1yr)", taxLotStatus: "Open", harvestFlag: true },
  { id: "lot_009", security: "Canada 5-Year Bond ETF", ticker: "XGV.TO", assetClass: "Fixed Income", entityId: "ent_005", entityName: "Hartwell Foundation", acquisitionDate: "2022-08-10", shares: 2000, costPerShare: 22.5, totalCostACB: 45000, currentPrice: 23.1, currentFMV: 46200, unrealizedGain: 1200, unrealizedGainPct: 2.7, holdingPeriod: "Long-term (>1yr)", taxLotStatus: "Open", harvestFlag: false },
  { id: "lot_010", security: "Apple Inc.", ticker: "AAPL", assetClass: "US Equities", entityId: "ent_008", entityName: "Personal / Lifestyle", acquisitionDate: "2024-06-01", shares: 50, costPerShare: 185, totalCostACB: 9250, currentPrice: 218, currentFMV: 10900, unrealizedGain: 1650, unrealizedGainPct: 17.8, holdingPeriod: "Short-term (<1yr)", taxLotStatus: "Open", harvestFlag: false },
  ...Array.from({ length: 15 }, (_, i) => ({
    id: `lot_${String(i + 11).padStart(3, "0")}`,
    security: `Security ${i + 11}`,
    ticker: `TKR${i + 11}.TO`,
    assetClass: ["Canadian Equities", "US Equities", "ETF", "Fixed Income"][i % 4],
    entityId: ["ent_001", "ent_002", "ent_004"][i % 3],
    entityName: ["Hartwell Holdings Inc.", "Hartwell Family Trust", "RH US Holdings LLC"][i % 3],
    acquisitionDate: "2023-01-15",
    shares: 100 + i * 50,
    costPerShare: 50 + i * 2,
    totalCostACB: 5000 + i * 500,
    currentPrice: 52 + i * 2,
    currentFMV: 5200 + i * 600,
    unrealizedGain: 200 + i * 100 - (i % 3 === 0 ? 500 : 0),
    unrealizedGainPct: 4 + i - (i % 3 === 0 ? 5 : 0),
    holdingPeriod: i % 2 === 0 ? "Long-term (>1yr)" : "Short-term (<1yr)",
    taxLotStatus: "Open",
    harvestFlag: i % 5 === 2,
  } as TaxLot)),
];

export interface CapitalGainsSummary {
  ytdRealized: { shortTerm: { gains: number; losses: number }; longTerm: { gains: number; losses: number } };
  unrealized: { gains: number; losses: number };
  estimatedTaxLiability: { federal: number; provincial: number; total: number };
  harvestOpportunities: number;
}

export const MOCK_CAPITAL_GAINS: CapitalGainsSummary = {
  ytdRealized: {
    shortTerm: { gains: 42000, losses: 8400 },
    longTerm: { gains: 242000, losses: 33600 },
  },
  unrealized: { gains: 1_840_000, losses: 124_000 },
  estimatedTaxLiability: { federal: 52000, provincial: 26000, total: 78000 },
  harvestOpportunities: 3,
};

export interface K1Slip {
  id: string;
  documentName: string;
  partnershipName: string;
  taxYear: number;
  slipType?: string;
  entityId: string;
  entityName?: string;
  status: string;
  uploadedAt: string;
  pages?: number;
  extractedData: { ordinaryIncome?: number; capitalGains?: number; foreignIncome?: number; distributionsReceived?: number } | null;
  confidence?: number;
}

export const MOCK_K1_SLIPS: K1Slip[] = [
  { id: "k1_001", documentName: "Cedar Hill Capital LP — K-1 2025", partnershipName: "Cedar Hill Capital LP", taxYear: 2025, entityId: "ent_001", entityName: "Hartwell Holdings Inc.", status: "Needs Extraction", uploadedAt: "2026-02-28", pages: 4, extractedData: null },
  { id: "k1_002", documentName: "Northleaf PE Fund III — T5013", partnershipName: "Northleaf Private Equity Fund III", slipType: "T5013", taxYear: 2025, entityId: "ent_001", entityName: "Hartwell Holdings Inc.", status: "Extracted", uploadedAt: "2026-02-20", extractedData: { ordinaryIncome: 84200, capitalGains: 42000, foreignIncome: 0, distributionsReceived: 120000 }, confidence: 94 },
  { id: "k1_003", documentName: "Blackstone RE Fund — K-1 2025", partnershipName: "Blackstone Real Estate Fund", slipType: "K-1", taxYear: 2025, entityId: "ent_002", entityName: "Hartwell Family Trust", status: "Needs Review", uploadedAt: "2026-02-25", extractedData: { ordinaryIncome: 12000, capitalGains: 28000, foreignIncome: 0, distributionsReceived: 40000 }, confidence: 88 },
  { id: "k1_004", documentName: "Hartwell Family Trust — T3 2025", partnershipName: "Hartwell Family Trust", slipType: "T3", taxYear: 2025, entityId: "ent_002", entityName: "Hartwell Family Trust", status: "Posted", uploadedAt: "2026-02-10", extractedData: { ordinaryIncome: 95000, capitalGains: 42000, foreignIncome: 0, distributionsReceived: 0 }, confidence: 98 },
  { id: "k1_005", documentName: "RH Mexico Property — Capital Account", partnershipName: "RH Mexico Property LLC", taxYear: 2025, entityId: "ent_007", entityName: "RH Mexico Property LLC", status: "Needs Extraction", uploadedAt: "2026-03-01", extractedData: null },
];

export interface PRLLoan {
  id: string;
  lender: string;
  borrower: string;
  principal: number;
  prescribedRate: number;
  loanDate: string;
  interestDueDate: string;
  interestPaidYTD: number;
  nextInterestDue: string;
  nextInterestAmount: number;
  status: string;
  attributionRisk: boolean;
}

export const MOCK_PRL_LOANS: PRLLoan[] = [
  { id: "prl_001", lender: "Robert Hartwell", borrower: "Hartwell Family Trust", principal: 2_000_000, prescribedRate: 2, loanDate: "2022-01-15", interestDueDate: "2023-01-30", interestPaidYTD: 40000, nextInterestDue: "2027-01-30", nextInterestAmount: 40000, status: "Current", attributionRisk: false },
  { id: "prl_002", lender: "Hartwell Holdings Inc.", borrower: "Hartwell 2024 Trust", principal: 500_000, prescribedRate: 2, loanDate: "2023-06-01", interestDueDate: "2026-01-30", interestPaidYTD: 0, nextInterestDue: "2026-01-30", nextInterestAmount: 10000, status: "Interest Overdue", attributionRisk: true },
];

export interface TaxCalendarItem {
  id: string;
  date: string;
  description: string;
  amount: string | number | null;
  entity: string;
  status?: string;
}

export const MOCK_TAX_CALENDAR: TaxCalendarItem[] = [
  { id: "cal_001", date: "2026-03-15", description: "Q1 Federal Estimated Tax", amount: 52000, entity: "Hartwell Holdings", status: "Scheduled" },
  { id: "cal_002", date: "2026-03-15", description: "Q1 Provincial Estimated Tax", amount: 26000, entity: "Hartwell Holdings", status: "Scheduled" },
  { id: "cal_003", date: "2026-03-31", description: "T4 Filing Deadline", amount: null, entity: "Household Payroll", status: "Due" },
  { id: "cal_004", date: "2026-04-30", description: "T1 Personal Tax Return", amount: null, entity: "Robert Hartwell", status: "Due" },
  { id: "cal_005", date: "2026-06-15", description: "Q2 Estimated Tax (estimate)", amount: "~$60,000", entity: "Multiple entities", status: "Review" },
];

export interface ComplianceFiling {
  id: string;
  filing: string;
  description: string;
  entity: string;
  jurisdiction: string;
  deadline: string;
  threshold: string;
  status: string;
  documents: number;
}

export const MOCK_COMPLIANCE_FILINGS: ComplianceFiling[] = [
  { id: "cf_001", filing: "T1135", description: "Foreign Income Verification", entity: "Multiple", jurisdiction: "CRA Canada", deadline: "2026-04-30", threshold: ">CAD $100K", status: "In Progress", documents: 2 },
  { id: "cf_002", filing: "FBAR", description: "Foreign Bank Account Report", entity: "RH US LLC", jurisdiction: "FinCEN USA", deadline: "2026-04-15", threshold: ">USD $10K", status: "Not Started", documents: 0 },
  { id: "cf_003", filing: "Form 8938", description: "FATCA Statement", entity: "RH US LLC", jurisdiction: "IRS USA", deadline: "2026-04-15", threshold: ">USD $50K", status: "Not Started", documents: 0 },
  { id: "cf_004", filing: "T3 Return", description: "Trust Return", entity: "HFT", jurisdiction: "CRA Canada", deadline: "2026-03-31", threshold: "Required", status: "In Progress", documents: 5 },
  { id: "cf_005", filing: "T5013", description: "Partnership Return", entity: "RHLP", jurisdiction: "CRA Canada", deadline: "2026-03-31", threshold: "Required", status: "Pending", documents: 3 },
  { id: "cf_006", filing: "Mex RFC", description: "Mexico Tax Registration", entity: "RH Mexico", jurisdiction: "SAT Mexico", deadline: "Annual", threshold: "Required", status: "Complete", documents: 4 },
  { id: "cf_007", filing: "Form 8621", description: "PFIC Annual Report", entity: "RH US LLC", jurisdiction: "IRS USA", deadline: "2026-04-15", threshold: "If PFIC", status: "N/A", documents: 0 },
  { id: "cf_008", filing: "W-8BEN-E", description: "Foreign Status Cert", entity: "Holdings", jurisdiction: "IRS USA", deadline: "On file", threshold: "Required", status: "Complete", documents: 1 },
];

export interface EstimatedTaxByEntity {
  entityId: string;
  entityName: string;
  ytdIncome: number;
  realizedGains: number;
  estTax: number;
  q1Payment: number;
  q1Status: string;
}

export const MOCK_ESTIMATED_TAX_BY_ENTITY: EstimatedTaxByEntity[] = [
  { entityId: "ent_001", entityName: "Hartwell Holdings Inc.", ytdIncome: 420000, realizedGains: 84000, estTax: 52000, q1Payment: 52000, q1Status: "Scheduled" },
  { entityId: "ent_002", entityName: "Hartwell Family Trust", ytdIncome: 280000, realizedGains: 42000, estTax: 26000, q1Payment: 26000, q1Status: "Scheduled" },
  { entityId: "ent_004", entityName: "RH US Holdings LLC", ytdIncome: 80000, realizedGains: 12000, estTax: 0, q1Payment: 0, q1Status: "N/A" },
];

export interface RealizedGainRow {
  id: string;
  date: string;
  security: string;
  entity: string;
  shares: number;
  acb: number;
  proceeds: number;
  gainLoss: number;
  type: string;
  estTax: number;
  status: string;
}

export const MOCK_REALIZED_GAINS: RealizedGainRow[] = [
  { id: "rg_001", date: "2026-01-15", security: "Shopify Inc.", entity: "Hartwell Holdings", shares: 200, acb: 12480, proceeds: 24960, gainLoss: 12480, type: "Long-term", estTax: 3120, status: "Reported" },
  { id: "rg_002", date: "2026-02-01", security: "Royal Bank", entity: "Hartwell Holdings", shares: 50, acb: 4900, proceeds: 7100, gainLoss: 2200, type: "Long-term", estTax: 550, status: "Reported" },
  { id: "rg_003", date: "2026-02-20", security: "Vanguard S&P 500", entity: "RH US LLC", shares: 30, acb: 12600, proceeds: 13350, gainLoss: 750, type: "Short-term", estTax: 300, status: "Pending" },
  { id: "rg_004", date: "2026-01-30", security: "iShares EAFE", entity: "Hartwell Family Trust", shares: 200, acb: 13600, proceeds: 12400, gainLoss: -1200, type: "Long-term", estTax: 0, status: "Reported" },
  { id: "rg_005", date: "2026-02-28", security: "Northleaf PE III", entity: "Hartwell Holdings", shares: 100, acb: 10000, proceeds: 11800, gainLoss: 1800, type: "Long-term", estTax: 450, status: "Pending" },
];

/** Monthly gains/loss for bar chart */
export const MOCK_GAINS_BY_MONTH = [
  { month: "Jan", gains: 84000, losses: 12000 },
  { month: "Feb", gains: 200000, losses: 30000 },
  { month: "Mar", gains: 0, losses: 0 },
];
