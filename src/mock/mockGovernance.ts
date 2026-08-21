/**
 * Mock governance data: council reports, succession/estate, philanthropy, document vault.
 */

export type CouncilReportStatus = "Draft" | "Review" | "Final" | "Distributed";

export interface CouncilReport {
  id: string;
  title: string;
  period: string;
  generatedDate: string;
  status: CouncilReportStatus;
  sections: string[];
  distributedTo: string[];
  pdfUrl: string | null;
}

/** In-memory store for reports generated in-session (so Report Builder can display them). */
export const GENERATED_REPORTS_STORE: CouncilReport[] = [];

export const MOCK_COUNCIL_REPORTS: CouncilReport[] = [
  {
    id: "rpt_001",
    title: "Q1 2026 Family Council Report",
    period: "Q1 2026",
    generatedDate: "2026-03-01",
    status: "Draft",
    sections: ["Net Worth Summary", "Investment Performance", "Spending Report", "Tax Position", "Entity Summary"],
    distributedTo: [],
    pdfUrl: null,
  },
  {
    id: "rpt_002",
    title: "Q4 2025 Family Council Report",
    period: "Q4 2025",
    generatedDate: "2025-12-15",
    status: "Final",
    sections: ["Net Worth Summary", "Investment Performance", "Spending Report", "Tax Position", "Entity Summary", "Upcoming Obligations"],
    distributedTo: ["Robert Hartwell", "Margaret Hartwell"],
    pdfUrl: "/reports/q4-2025.pdf",
  },
  {
    id: "rpt_003",
    title: "Q3 2025 Family Council Report",
    period: "Q3 2025",
    generatedDate: "2025-10-01",
    status: "Distributed",
    sections: ["Net Worth Summary", "Investment Performance", "Spending Report", "Tax Position"],
    distributedTo: ["Robert Hartwell", "Margaret Hartwell", "Emma Hartwell", "James Hartwell"],
    pdfUrl: "/reports/q3-2025.pdf",
  },
  {
    id: "rpt_004",
    title: "Mid-Year 2025 Family Council Report",
    period: "H1 2025",
    generatedDate: "2025-07-01",
    status: "Review",
    sections: ["Net Worth Summary", "Investment Performance", "Spending Report", "Tax Position", "Entity Summary"],
    distributedTo: [],
    pdfUrl: null,
  },
];

export interface NextGenBeneficiary {
  name: string;
  relationship: string;
  entities: string[];
  allocatedValue: number;
  percentOfEstate?: number;
  lastDistribution?: string;
  portalAccess?: boolean;
}

export interface EstatePlan {
  freezeDate: string;
  fmvAtFreeze: number;
  currentFMV: number;
  accruedGainSinceFreeze: number;
  estGainTax: number;
  nextGenBeneficiaries: NextGenBeneficiary[];
  giftTracking: {
    annualExclusionUsed2025: number;
    lifetimeExemptionUsed: number;
    gstExemptionUsed: number;
  };
  prescribedRateAtFreeze?: number;
  nextEstateValuation?: string;
  lastActuaryReview?: string;
}

export const MOCK_ESTATE_PLAN: EstatePlan = {
  freezeDate: "2019-06-01",
  fmvAtFreeze: 12_000_000,
  currentFMV: 47_500_000,
  accruedGainSinceFreeze: 35_500_000,
  estGainTax: 8_875_000,
  nextGenBeneficiaries: [
    { name: "Emma Hartwell", relationship: "Daughter", entities: ["Hartwell 2024 Trust"], allocatedValue: 1_800_000, percentOfEstate: 3.8, lastDistribution: "—", portalAccess: true },
    { name: "James Hartwell", relationship: "Son", entities: ["Hartwell Family Trust (20% share)"], allocatedValue: 2_840_000, percentOfEstate: 6.0, lastDistribution: "2025-06-01", portalAccess: false },
  ],
  giftTracking: {
    annualExclusionUsed2025: 30_000,
    lifetimeExemptionUsed: 0,
    gstExemptionUsed: 0,
  },
  prescribedRateAtFreeze: 2.0,
  nextEstateValuation: "Due Dec 2026",
  lastActuaryReview: "Nov 2025",
};

export interface PhilanthropyGrant {
  id: string;
  recipient: string;
  amount: number;
  pledgeDate: string | null;
  paymentDate: string | null;
  status: "Pledged" | "Paid" | "Cancelled";
}

export interface PhilanthropyData {
  foundation: {
    name: string;
    entityId: string;
    endowment: number;
    minimumDistribution: number;
    ytdDistributions: number;
    remainingToDistribute: number;
    deadlineDate: string;
  };
  grants: PhilanthropyGrant[];
  dadFund: {
    name: string;
    balance: number;
    ytdContributions: number;
    ytdRecommendations: number;
  };
}

export const MOCK_PHILANTHROPY: PhilanthropyData = {
  foundation: {
    name: "Hartwell Foundation",
    entityId: "ent_005",
    endowment: 2_100_000,
    minimumDistribution: 105_000,
    ytdDistributions: 0,
    remainingToDistribute: 105_000,
    deadlineDate: "2026-12-31",
  },
  grants: [
    { id: "grant_001", recipient: "SickKids Foundation", amount: 50_000, pledgeDate: "2026-01-15", paymentDate: null, status: "Pledged" },
    { id: "grant_002", recipient: "University of Toronto", amount: 25_000, pledgeDate: "2025-10-01", paymentDate: "2025-11-20", status: "Paid" },
    { id: "grant_003", recipient: "United Way Toronto", amount: 15_000, pledgeDate: "2026-02-01", paymentDate: null, status: "Pledged" },
    { id: "grant_004", recipient: "Nature Conservancy Canada", amount: 30_000, pledgeDate: null, paymentDate: "2025-09-15", status: "Paid" },
    { id: "grant_005", recipient: "Local Community Fund", amount: 10_000, pledgeDate: "2026-01-01", paymentDate: null, status: "Cancelled" },
  ],
  dadFund: {
    name: "Hartwell DAF at TD",
    balance: 340_000,
    ytdContributions: 25_000,
    ytdRecommendations: 0,
  },
};

export const MOCK_DAF_ACTIVITY = [
  { id: "daf_001", date: "2026-02-15", type: "Contribution", amount: 25_000, description: "Annual DAF contribution", balanceAfter: 340_000 },
  { id: "daf_002", date: "2025-12-01", type: "Recommendation", amount: -10_000, description: "SickKids Foundation", balanceAfter: 315_000 },
  { id: "daf_003", date: "2025-11-01", type: "Market Return", amount: 2_400, description: "Q4 investment return", balanceAfter: 325_000 },
];

export const MOCK_CHARITABLE_RECEIPTS = [
  { id: "rec_001", charityName: "University of Toronto", date: "2025-11-20", amount: 25_000, receiptNumber: "UoT-2025-8842" },
  { id: "rec_002", charityName: "Nature Conservancy Canada", date: "2025-09-15", amount: 30_000, receiptNumber: "NCC-2025-2210" },
];

export interface VaultDocument {
  id: string;
  name: string;
  category: string;
  entityId: string;
  entityName?: string;
  taxYear: number | null;
  uploadedAt: string;
  aiTags: string[];
  fileType: string;
  fileSizeMB: number;
  expiryDate: string | null;
  isConfidential: boolean;
  description: string;
}

const VAULT_CATEGORIES = [
  "Trust Documents",
  "Corporate (Holdco)",
  "Partnership Agreements",
  "Tax Returns",
  "Insurance Policies",
  "Property Documents",
  "Estate Planning",
  "Custodian Agreements",
] as const;

export const MOCK_VAULT_DOCUMENTS: VaultDocument[] = [
  { id: "vlt_001", name: "Hartwell Family Trust Deed", category: "Trust Documents", entityId: "ent_002", entityName: "Hartwell Family Trust", taxYear: null, uploadedAt: "2024-08-10", aiTags: ["trust", "deed", "family-trust", "ontario"], fileType: "pdf", fileSizeMB: 4.2, expiryDate: null, isConfidential: true, description: "Original trust deed with all amendments" },
  { id: "vlt_002", name: "Hartwell 2024 Trust Agreement", category: "Trust Documents", entityId: "ent_006", entityName: "Hartwell 2024 Trust", taxYear: null, uploadedAt: "2024-03-01", aiTags: ["trust", "estate"], fileType: "pdf", fileSizeMB: 2.1, expiryDate: null, isConfidential: true, description: "Trust agreement for next-gen beneficiary" },
  { id: "vlt_003", name: "Hartwell Holdings Inc. Articles", category: "Corporate (Holdco)", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", taxYear: null, uploadedAt: "2023-01-15", aiTags: ["corporate", "articles", "holdco"], fileType: "pdf", fileSizeMB: 0.8, expiryDate: null, isConfidential: false, description: "Articles of incorporation and amendments" },
  { id: "vlt_004", name: "RH Real Estate LP Agreement", category: "Partnership Agreements", entityId: "ent_003", entityName: "RH Real Estate LP", taxYear: null, uploadedAt: "2022-06-20", aiTags: ["partnership", "real-estate", "lp"], fileType: "pdf", fileSizeMB: 3.5, expiryDate: null, isConfidential: true, description: "Limited partnership agreement" },
  { id: "vlt_005", name: "Cedar Hill Capital LP Agreement", category: "Partnership Agreements", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", taxYear: null, uploadedAt: "2019-04-01", aiTags: ["partnership", "pe", "cedar-hill"], fileType: "pdf", fileSizeMB: 5.0, expiryDate: null, isConfidential: true, description: "PE fund LP agreement" },
  { id: "vlt_006", name: "T1 Personal Tax Return 2025", category: "Tax Returns", entityId: "ent_008", taxYear: 2025, uploadedAt: "2026-02-28", aiTags: ["tax", "t1", "personal"], fileType: "pdf", fileSizeMB: 1.2, expiryDate: null, isConfidential: true, description: "Robert Hartwell T1 2025" },
  { id: "vlt_007", name: "T3 Trust Return 2025", category: "Tax Returns", entityId: "ent_002", entityName: "Hartwell Family Trust", taxYear: 2025, uploadedAt: "2026-03-01", aiTags: ["tax", "t3", "trust"], fileType: "pdf", fileSizeMB: 0.9, expiryDate: null, isConfidential: true, description: "Hartwell Family Trust T3" },
  { id: "vlt_008", name: "Property Insurance — Forest Hill", category: "Insurance Policies", entityId: "ent_008", taxYear: null, uploadedAt: "2025-10-01", aiTags: ["insurance", "property", "residence"], fileType: "pdf", fileSizeMB: 0.5, expiryDate: "2026-10-01", isConfidential: false, description: "Home insurance policy" },
  { id: "vlt_009", name: "Umbrella Liability Policy", category: "Insurance Policies", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", taxYear: null, uploadedAt: "2024-07-01", aiTags: ["insurance", "liability", "umbrella"], fileType: "pdf", fileSizeMB: 0.4, expiryDate: "2026-07-01", isConfidential: true, description: "Excess liability coverage" },
  { id: "vlt_010", name: "Forest Hill Deed", category: "Property Documents", entityId: "ent_008", taxYear: null, uploadedAt: "2012-07-15", aiTags: ["property", "deed", "residence"], fileType: "pdf", fileSizeMB: 2.0, expiryDate: null, isConfidential: true, description: "Primary residence deed" },
  { id: "vlt_011", name: "Muskoka Cottage Title", category: "Property Documents", entityId: "ent_002", entityName: "Hartwell Family Trust", taxYear: null, uploadedAt: "2018-05-10", aiTags: ["property", "cottage", "title"], fileType: "pdf", fileSizeMB: 1.8, expiryDate: null, isConfidential: true, description: "Vacation property title" },
  { id: "vlt_012", name: "Estate Plan Summary 2025", category: "Estate Planning", entityId: "ent_008", taxYear: null, uploadedAt: "2025-11-01", aiTags: ["estate", "succession", "will"], fileType: "pdf", fileSizeMB: 1.5, expiryDate: null, isConfidential: true, description: "Estate planning overview and freeze summary" },
  { id: "vlt_013", name: "RBC DS Custody Agreement", category: "Custodian Agreements", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", taxYear: null, uploadedAt: "2020-02-01", aiTags: ["custodian", "rbc", "securities"], fileType: "pdf", fileSizeMB: 2.2, expiryDate: "2027-02-01", isConfidential: true, description: "RBC Dominion Securities custody agreement" },
  { id: "vlt_014", name: "T2 Corporate Return 2025", category: "Tax Returns", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", taxYear: 2025, uploadedAt: "2026-02-20", aiTags: ["tax", "t2", "corporate"], fileType: "pdf", fileSizeMB: 1.1, expiryDate: null, isConfidential: true, description: "Hartwell Holdings T2 2025" },
  { id: "vlt_015", name: "T5013 Partnership Return 2025", category: "Tax Returns", entityId: "ent_003", entityName: "RH Real Estate LP", taxYear: 2025, uploadedAt: "2026-03-05", aiTags: ["tax", "t5013", "partnership"], fileType: "pdf", fileSizeMB: 0.7, expiryDate: null, isConfidential: true, description: "RH Real Estate LP T5013" },
  { id: "vlt_016", name: "Holdco Minutes 2025", category: "Corporate (Holdco)", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", taxYear: 2025, uploadedAt: "2026-01-10", aiTags: ["corporate", "minutes", "agm"], fileType: "pdf", fileSizeMB: 0.3, expiryDate: null, isConfidential: false, description: "Annual general meeting minutes" },
  { id: "vlt_017", name: "Art Collection Insurance", category: "Insurance Policies", entityId: "ent_008", taxYear: null, uploadedAt: "2025-09-01", aiTags: ["insurance", "art", "collectibles"], fileType: "pdf", fileSizeMB: 0.6, expiryDate: "2026-09-01", isConfidential: true, description: "Fine art and collectibles policy" },
  { id: "vlt_018", name: "RH US LLC Operating Agreement", category: "Corporate (Holdco)", entityId: "ent_004", entityName: "RH US Holdings LLC", taxYear: null, uploadedAt: "2021-04-15", aiTags: ["llc", "us", "operating-agreement"], fileType: "pdf", fileSizeMB: 2.5, expiryDate: null, isConfidential: true, description: "US LLC operating agreement" },
  { id: "vlt_019", name: "Hartwell Foundation Bylaws", category: "Trust Documents", entityId: "ent_005", entityName: "Hartwell Foundation", taxYear: null, uploadedAt: "2015-03-01", aiTags: ["foundation", "bylaws", "charity"], fileType: "pdf", fileSizeMB: 1.0, expiryDate: null, isConfidential: false, description: "Foundation bylaws and governance" },
  { id: "vlt_020", name: "TD Wealth Custody Agreement", category: "Custodian Agreements", entityId: "ent_002", entityName: "Hartwell Family Trust", taxYear: null, uploadedAt: "2019-08-01", aiTags: ["custodian", "td", "wealth"], fileType: "pdf", fileSizeMB: 1.9, expiryDate: "2026-08-01", isConfidential: true, description: "TD Wealth custody agreement" },
];

export const VAULT_CATEGORY_LIST = ["All Documents", ...VAULT_CATEGORIES] as const;

export function getVaultCategoryCounts(docs: VaultDocument[]): Record<string, number> {
  const counts: Record<string, number> = { "All Documents": docs.length };
  VAULT_CATEGORIES.forEach((c) => {
    counts[c] = docs.filter((d) => d.category === c).length;
  });
  return counts;
}

export const REPORT_SECTION_OPTIONS = [
  "Executive Net Worth Summary",
  "Investment Performance (vs. benchmark)",
  "Lifestyle Spending Report",
  "Tax Position Overview",
  "Entity Summary",
  "Upcoming Obligations",
  "Succession & Estate Update",
  "Philanthropy Report",
  "Cross-Border Compliance Status",
] as const;

export const FAMILY_MEMBERS_FOR_DISTRIBUTION = ["Robert Hartwell", "Margaret Hartwell", "Emma Hartwell", "James Hartwell"];

export interface GiftRecord {
  id: string;
  date: string;
  recipient: string;
  amount: number;
  type: string;
  relationship: string;
  notes: string;
}

export const MOCK_GIFT_RECORDS: GiftRecord[] = [
  { id: "gift_001", date: "2025-12-15", recipient: "Emma Hartwell", amount: 15_000, type: "Annual Exclusion", relationship: "Daughter", notes: "Annual gift" },
  { id: "gift_002", date: "2025-12-15", recipient: "James Hartwell", amount: 15_000, type: "Annual Exclusion", relationship: "Son", notes: "Annual gift" },
];
