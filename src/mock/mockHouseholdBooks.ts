/**
 * Mock data for the Household Book module.
 * Models how income flows to individuals in a family office context.
 */

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FAMILY MEMBERS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export interface FamilyMember {
  id: string;
  name: string;
  shortName: string;
  role: string;
  relationship: string;
  dateOfBirth: string;
  sinMasked: string;
  taxResidency: string;
  marginalTaxRate: number;
  rrspRoom: number;
  tfsaRoom: number;
  avatarColor: string;
  initials: string;
  entities: string[];
  trustBeneficiary: string[];
  isDirector: boolean;
  isTrustee: boolean;
}

export const mockFamilyMembers: FamilyMember[] = [
  {
    id: "mem_001",
    name: "Robert Hartwell",
    shortName: "Robert",
    role: "Patriarch",
    relationship: "Principal",
    dateOfBirth: "1958-04-12",
    sinMasked: "***-***-401",
    taxResidency: "Canada (Ontario)",
    marginalTaxRate: 53.53,
    rrspRoom: 0,
    tfsaRoom: 7000,
    avatarColor: "#1E3A5F",
    initials: "RH",
    entities: ["ent_001", "ent_002", "ent_003", "ent_004", "ent_005"],
    trustBeneficiary: ["ent_002"],
    isDirector: true,
    isTrustee: true,
  },
  {
    id: "mem_002",
    name: "Margaret Hartwell",
    shortName: "Margaret",
    role: "Spouse",
    relationship: "Spouse of Principal",
    dateOfBirth: "1961-09-28",
    sinMasked: "***-***-217",
    taxResidency: "Canada (Ontario)",
    marginalTaxRate: 53.53,
    rrspRoom: 18400,
    tfsaRoom: 7000,
    avatarColor: "#7C2D51",
    initials: "MH",
    entities: ["ent_002"],
    trustBeneficiary: ["ent_002"],
    isDirector: false,
    isTrustee: false,
  },
  {
    id: "mem_003",
    name: "Emma Hartwell",
    shortName: "Emma",
    role: "Daughter",
    relationship: "Adult Child",
    dateOfBirth: "1989-06-14",
    sinMasked: "***-***-583",
    taxResidency: "Canada (Ontario)",
    marginalTaxRate: 29.65,
    rrspRoom: 31200,
    tfsaRoom: 95000,
    avatarColor: "#1F5C3A",
    initials: "EH",
    entities: ["ent_006"],
    trustBeneficiary: ["ent_002", "ent_006"],
    isDirector: false,
    isTrustee: false,
  },
  {
    id: "mem_004",
    name: "James Hartwell",
    shortName: "James",
    role: "Son",
    relationship: "Adult Child",
    dateOfBirth: "1992-11-03",
    sinMasked: "***-***-762",
    taxResidency: "Canada (Ontario)",
    marginalTaxRate: 33.89,
    rrspRoom: 24800,
    tfsaRoom: 75000,
    avatarColor: "#7C4A1E",
    initials: "JH",
    entities: [],
    trustBeneficiary: ["ent_002", "ent_006"],
    isDirector: false,
    isTrustee: false,
  },
];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// INCOME LEDGER ENTRIES (per member, YTD 2026)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Income types: eligible_dividend | non_eligible_dividend | interest |
// capital_gain | rental_income | employment_salary | employment_bonus |
// trust_distribution | trust_capital_gain | trust_dividend |
// partnership_allocation | other_income

export type IncomeType =
  | "eligible_dividend"
  | "non_eligible_dividend"
  | "interest"
  | "capital_gain"
  | "rental_income"
  | "employment_salary"
  | "employment_bonus"
  | "trust_distribution"
  | "trust_capital_gain"
  | "trust_dividend"
  | "partnership_allocation"
  | "other_income";

export interface IncomeLedgerEntry {
  id: string;
  memberId: string;
  date: string;
  incomeType: IncomeType;
  description: string;
  sourceEntityId: string;
  sourceEntityName?: string;
  grossAmount: number;
  taxWithheld?: number;
  netAmount: number;
  currency: string;
  taxYear: number;
  grossUpFactor?: number;
  dividendTaxCredit?: number;
  effectiveTaxRate?: number;
  estimatedTax?: number;
  taxableAmount?: number;
  inclusionRate?: number;
  slipType: string;
  slipStatus: "Expected" | "Received" | "Filed";
  costBase?: number;
  proceeds?: number;
  rrspContributionGenerated?: number;
  cppContributed?: number;
  notes?: string;
  reconciled: boolean;
  /** References mockConsolidatedLedger / GL */
  glEntryId?: string;
  glEntityId?: string;
}

export const mockIncomeLedger: IncomeLedgerEntry[] = [
  // ── ROBERT HARTWELL ────────────────────────────────
  {
    id: "inc_001",
    memberId: "mem_001",
    date: "2026-01-15",
    incomeType: "eligible_dividend",
    description: "Eligible dividend — Hartwell Holdings Inc.",
    sourceEntityId: "ent_001",
    sourceEntityName: "Hartwell Holdings Inc.",
    grossAmount: 84000,
    taxWithheld: 0,
    netAmount: 84000,
    currency: "CAD",
    taxYear: 2026,
    grossUpFactor: 1.38,
    dividendTaxCredit: 15.0198,
    effectiveTaxRate: 24.81,
    estimatedTax: 20840,
    slipType: "T5",
    slipStatus: "Expected",
    notes: "Q4 2025 dividend declared Jan 5, paid Jan 15",
    reconciled: true,
    glEntryId: "JE-2026-0101",
    glEntityId: "ent_001",
  },
  {
    id: "inc_002",
    memberId: "mem_001",
    date: "2026-02-28",
    incomeType: "employment_salary",
    description: "Salary — Hartwell Holdings Inc. (Director fee)",
    sourceEntityId: "ent_001",
    grossAmount: 24000,
    netAmount: 16842,
    taxWithheld: 7158,
    currency: "CAD",
    taxYear: 2026,
    effectiveTaxRate: 53.53,
    estimatedTax: 7158,
    slipType: "T4",
    slipStatus: "Expected",
    rrspContributionGenerated: 4320,
    cppContributed: 1068,
    notes: "Bi-monthly director salary",
    reconciled: true,
    glEntryId: "JE-2026-0201",
    glEntityId: "ent_001",
  },
  {
    id: "inc_003",
    memberId: "mem_001",
    date: "2026-01-31",
    incomeType: "interest",
    description: "Interest — RBC GIC maturing Jan 31",
    sourceEntityId: "ent_001",
    grossAmount: 12400,
    netAmount: 12400,
    taxWithheld: 0,
    currency: "CAD",
    taxYear: 2026,
    effectiveTaxRate: 53.53,
    estimatedTax: 6637,
    slipType: "T5",
    slipStatus: "Received",
    reconciled: true,
    glEntryId: "JE-2026-0102",
    glEntityId: "ent_001",
  },
  {
    id: "inc_004",
    memberId: "mem_001",
    date: "2026-02-15",
    incomeType: "capital_gain",
    description: "Capital gain — Sale of XSP.TO (500 shares)",
    sourceEntityId: "ent_001",
    grossAmount: 42000,
    taxableAmount: 21000,
    netAmount: 42000,
    taxWithheld: 0,
    currency: "CAD",
    taxYear: 2026,
    inclusionRate: 0.5,
    effectiveTaxRate: 26.765,
    estimatedTax: 11241,
    slipType: "T5008",
    slipStatus: "Expected",
    costBase: 31200,
    proceeds: 73200,
    reconciled: false,
    glEntryId: "JE-2026-0215",
    glEntityId: "ent_001",
  },

  // ── MARGARET HARTWELL ──────────────────────────────
  {
    id: "inc_005",
    memberId: "mem_002",
    date: "2026-01-15",
    incomeType: "trust_dividend",
    description: "Trust income allocation — Hartwell Family Trust (eligible dividends)",
    sourceEntityId: "ent_002",
    sourceEntityName: "Hartwell Family Trust",
    grossAmount: 28000,
    netAmount: 28000,
    taxWithheld: 0,
    currency: "CAD",
    taxYear: 2026,
    grossUpFactor: 1.38,
    effectiveTaxRate: 24.81,
    estimatedTax: 6947,
    slipType: "T3",
    slipStatus: "Expected",
    notes: "Trustee resolution dated Jan 10, 2026",
    reconciled: true,
    glEntryId: "JE-2026-0110",
    glEntityId: "ent_002",
  },
  {
    id: "inc_006",
    memberId: "mem_002",
    date: "2026-02-28",
    incomeType: "employment_salary",
    description: "Salary — Hartwell Holdings Inc. (Family Office role)",
    sourceEntityId: "ent_001",
    grossAmount: 18000,
    netAmount: 12614,
    taxWithheld: 5386,
    currency: "CAD",
    taxYear: 2026,
    effectiveTaxRate: 43.22,
    estimatedTax: 5386,
    slipType: "T4",
    slipStatus: "Expected",
    rrspContributionGenerated: 3240,
    reconciled: true,
    glEntryId: "JE-2026-0202",
    glEntityId: "ent_001",
  },

  // ── EMMA HARTWELL ──────────────────────────────────
  {
    id: "inc_007",
    memberId: "mem_003",
    date: "2026-01-15",
    incomeType: "trust_distribution",
    description: "Trust distribution — Hartwell Family Trust (interest income)",
    sourceEntityId: "ent_002",
    grossAmount: 18400,
    netAmount: 18400,
    taxWithheld: 0,
    currency: "CAD",
    taxYear: 2026,
    effectiveTaxRate: 29.65,
    estimatedTax: 5455,
    slipType: "T3",
    slipStatus: "Expected",
    notes: "Income allocated to Emma — lower marginal rate strategy",
    reconciled: true,
    glEntryId: "JE-2026-0111",
    glEntityId: "ent_002",
  },
  {
    id: "inc_008",
    memberId: "mem_003",
    date: "2026-01-15",
    incomeType: "trust_capital_gain",
    description: "Capital gain allocation — Hartwell Family Trust (50% inclusion)",
    sourceEntityId: "ent_002",
    grossAmount: 24000,
    taxableAmount: 12000,
    netAmount: 24000,
    taxWithheld: 0,
    currency: "CAD",
    taxYear: 2026,
    inclusionRate: 0.5,
    effectiveTaxRate: 14.825,
    estimatedTax: 1779,
    slipType: "T3",
    slipStatus: "Expected",
    notes: "Capital gain routed to Emma — maximizes family tax efficiency",
    reconciled: true,
    glEntryId: "JE-2026-0112",
    glEntityId: "ent_002",
  },
  {
    id: "inc_009",
    memberId: "mem_003",
    date: "2026-02-01",
    incomeType: "employment_salary",
    description: "Salary — Hartwell Holdings Inc. (Communications role)",
    sourceEntityId: "ent_001",
    grossAmount: 8000,
    netAmount: 6184,
    taxWithheld: 1816,
    currency: "CAD",
    taxYear: 2026,
    effectiveTaxRate: 29.65,
    estimatedTax: 1816,
    slipType: "T4",
    slipStatus: "Expected",
    rrspContributionGenerated: 1440,
    reconciled: true,
    glEntryId: "JE-2026-0203",
    glEntityId: "ent_001",
  },

  // ── JAMES HARTWELL ─────────────────────────────────
  {
    id: "inc_010",
    memberId: "mem_004",
    date: "2026-01-15",
    incomeType: "trust_distribution",
    description: "Trust distribution — Hartwell Family Trust (non-eligible dividends)",
    sourceEntityId: "ent_002",
    grossAmount: 22000,
    netAmount: 22000,
    taxWithheld: 0,
    currency: "CAD",
    taxYear: 2026,
    effectiveTaxRate: 33.89,
    estimatedTax: 7456,
    slipType: "T3",
    slipStatus: "Expected",
    reconciled: true,
    glEntryId: "JE-2026-0113",
    glEntityId: "ent_002",
  },
  {
    id: "inc_011",
    memberId: "mem_004",
    date: "2026-02-01",
    incomeType: "employment_salary",
    description: "Salary — Hartwell Holdings Inc. (Operations Analyst)",
    sourceEntityId: "ent_001",
    grossAmount: 10000,
    netAmount: 7389,
    taxWithheld: 2611,
    currency: "CAD",
    taxYear: 2026,
    effectiveTaxRate: 33.89,
    estimatedTax: 2611,
    slipType: "T4",
    slipStatus: "Expected",
    rrspContributionGenerated: 1800,
    reconciled: true,
    glEntryId: "JE-2026-0204",
    glEntityId: "ent_001",
  },
];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// PERSONAL NET WORTH (per member)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export interface PersonalNetWorth {
  memberId: string;
  asOfDate: string;
  shareOfHoldco?: number;
  shareOfFamilyTrust?: number;
  shareOfRealEstateLP?: number;
  personalInvestments?: number;
  rrsp?: number;
  tfsa?: number;
  realEstate?: number;
  personalAssets?: number;
  cashPersonal?: number;
  mortgages?: number;
  otherLiabilities?: number;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  currency: string;
}

export const mockPersonalNetWorth: PersonalNetWorth[] = [
  {
    memberId: "mem_001",
    asOfDate: "2026-03-01",
    shareOfHoldco: 22100000,
    shareOfFamilyTrust: 7100000,
    shareOfRealEstateLP: 5250000,
    personalInvestments: 2840000,
    rrsp: 0,
    tfsa: 420000,
    realEstate: 8400000,
    personalAssets: 1240000,
    cashPersonal: 210000,
    mortgages: 0,
    otherLiabilities: 84000,
    totalAssets: 47560000,
    totalLiabilities: 84000,
    netWorth: 47476000,
    currency: "CAD",
  },
  {
    memberId: "mem_002",
    asOfDate: "2026-03-01",
    shareOfFamilyTrust: 2840000,
    personalInvestments: 1200000,
    rrsp: 840000,
    tfsa: 320000,
    realEstate: 0,
    personalAssets: 420000,
    cashPersonal: 84000,
    totalAssets: 5704000,
    totalLiabilities: 0,
    netWorth: 5704000,
    currency: "CAD",
  },
  {
    memberId: "mem_003",
    asOfDate: "2026-03-01",
    shareOfFamilyTrust: 1800000,
    personalInvestments: 420000,
    rrsp: 84000,
    tfsa: 210000,
    realEstate: 0,
    personalAssets: 42000,
    cashPersonal: 28000,
    totalAssets: 2584000,
    totalLiabilities: 0,
    netWorth: 2584000,
    currency: "CAD",
  },
  {
    memberId: "mem_004",
    asOfDate: "2026-03-01",
    shareOfFamilyTrust: 1800000,
    personalInvestments: 180000,
    rrsp: 42000,
    tfsa: 84000,
    realEstate: 0,
    personalAssets: 28000,
    cashPersonal: 14000,
    totalAssets: 2148000,
    totalLiabilities: 0,
    netWorth: 2148000,
    currency: "CAD",
  },
];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// TAX SUMMARY (per member, YTD 2026)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export interface YtdIncome {
  eligibleDividends?: number;
  nonEligibleDividends?: number;
  interest?: number;
  capitalGains?: number;
  taxableCapitalGains?: number;
  employmentIncome?: number;
  trustDistributions?: number;
  trustDividends?: number;
  trustCapitalGains?: number;
  other?: number;
  totalGross: number;
  totalTaxable: number;
}

export interface MemberTaxSummary {
  memberId: string;
  taxYear: number;
  ytdIncome: YtdIncome;
  estimatedTaxLiability: { federal: number; provincial: number; total: number };
  taxPaidYTD: number;
  taxOwingBalance: number;
  rrspContributionsYTD?: number;
  tfsaContributionsYTD?: number;
  cppContributedYTD?: number;
  marginalRate: number;
  averageRate: number;
}

export const mockMemberTaxSummary: MemberTaxSummary[] = [
  {
    memberId: "mem_001",
    taxYear: 2026,
    ytdIncome: {
      eligibleDividends: 84000,
      nonEligibleDividends: 0,
      interest: 12400,
      capitalGains: 42000,
      taxableCapitalGains: 21000,
      employmentIncome: 24000,
      trustDistributions: 0,
      other: 0,
      totalGross: 162400,
      totalTaxable: 141400,
    },
    estimatedTaxLiability: { federal: 25840, provincial: 9876, total: 35716 },
    taxPaidYTD: 7158,
    taxOwingBalance: 28558,
    rrspContributionsYTD: 4320,
    tfsaContributionsYTD: 0,
    cppContributedYTD: 1068,
    marginalRate: 53.53,
    averageRate: 21.98,
  },
  {
    memberId: "mem_002",
    taxYear: 2026,
    ytdIncome: {
      eligibleDividends: 0,
      trustDistributions: 28000,
      trustDividends: 28000,
      employmentIncome: 18000,
      totalGross: 46000,
      totalTaxable: 46000,
    },
    estimatedTaxLiability: { federal: 7840, provincial: 3340, total: 11180 },
    taxPaidYTD: 5386,
    taxOwingBalance: 5794,
    rrspContributionsYTD: 0,
    tfsaContributionsYTD: 0,
    marginalRate: 43.22,
    averageRate: 24.3,
  },
  {
    memberId: "mem_003",
    taxYear: 2026,
    ytdIncome: {
      trustDistributions: 18400,
      trustCapitalGains: 24000,
      taxableCapitalGains: 12000,
      employmentIncome: 8000,
      totalGross: 50400,
      totalTaxable: 38400,
    },
    estimatedTaxLiability: { federal: 5840, provincial: 1250, total: 7090 },
    taxPaidYTD: 1816,
    taxOwingBalance: 5274,
    marginalRate: 29.65,
    averageRate: 18.47,
  },
  {
    memberId: "mem_004",
    taxYear: 2026,
    ytdIncome: {
      trustDistributions: 22000,
      employmentIncome: 10000,
      totalGross: 32000,
      totalTaxable: 32000,
    },
    estimatedTaxLiability: { federal: 5840, provincial: 2210, total: 8050 },
    taxPaidYTD: 2611,
    taxOwingBalance: 5439,
    marginalRate: 33.89,
    averageRate: 25.16,
  },
];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// TRUST DISTRIBUTIONS (decision log)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export interface TrustAllocation {
  memberId: string;
  memberName: string;
  incomeType: string;
  amount: number;
  notes: string;
}

export interface TrustDistribution {
  id: string;
  trustId: string;
  trustName: string;
  taxYear: number;
  resolutionDate: string;
  resolutionStatus: "Draft" | "Passed" | "Filed";
  totalTrustIncome: number;
  allocations: TrustAllocation[];
  totalAllocated: number;
  retained: number;
  taxSavingVsConcentrated: number;
  notes: string;
}

export const mockTrustDistributions: TrustDistribution[] = [
  {
    id: "dist_001",
    trustId: "ent_002",
    trustName: "Hartwell Family Trust",
    taxYear: 2026,
    resolutionDate: "2026-01-10",
    resolutionStatus: "Passed",
    totalTrustIncome: 140000,
    allocations: [
      {
        memberId: "mem_001",
        memberName: "Robert Hartwell",
        incomeType: "eligible_dividend",
        amount: 0,
        notes: "None this year — Robert at top rate",
      },
      {
        memberId: "mem_002",
        memberName: "Margaret Hartwell",
        incomeType: "eligible_dividend",
        amount: 28000,
        notes: "Eligible dividends routed to Margaret",
      },
      {
        memberId: "mem_003",
        memberName: "Emma Hartwell",
        incomeType: "interest",
        amount: 18400,
        notes: "Interest income + capital gain to Emma (lower rate)",
      },
      {
        memberId: "mem_003",
        memberName: "Emma Hartwell",
        incomeType: "capital_gain",
        amount: 24000,
        notes: "Capital gain allocated to Emma",
      },
      {
        memberId: "mem_004",
        memberName: "James Hartwell",
        incomeType: "non_eligible_dividend",
        amount: 22000,
        notes: "Non-eligible dividends to James",
      },
    ],
    totalAllocated: 92400,
    retained: 47600,
    taxSavingVsConcentrated: 18420,
    notes: "Annual income allocation — optimized for family tax efficiency",
  },
];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SALARY/DIVIDEND OPTIMIZATION (annual decision)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export interface SalaryDivScenario {
  id: string;
  label: string;
  salary: number;
  dividends: number;
  totalTax: number;
  rrspRoom: number;
  cppCost: number;
  effectiveRate: number;
  notes: string;
}

export interface SalaryDivOptimization {
  year: number;
  memberId: string;
  currentMix: {
    salary: number;
    eligibleDividends: number;
    totalExtraction: number;
  };
  scenarios: SalaryDivScenario[];
  recommendation: string;
  lastReviewed: string;
  nextReview: string;
}

export const mockSalaryDivOptimization: SalaryDivOptimization = {
  year: 2026,
  memberId: "mem_001",
  currentMix: {
    salary: 144000,
    eligibleDividends: 84000,
    totalExtraction: 228000,
  },
  scenarios: [
    {
      id: "scen_001",
      label: "Current Mix",
      salary: 144000,
      dividends: 84000,
      totalTax: 85200,
      rrspRoom: 25920,
      cppCost: 6414,
      effectiveRate: 37.37,
      notes: "Current strategy. Balanced RRSP room vs dividend credit.",
    },
    {
      id: "scen_002",
      label: "Maximize Dividends",
      salary: 0,
      dividends: 228000,
      totalTax: 68400,
      rrspRoom: 0,
      cppCost: 0,
      effectiveRate: 30.0,
      notes: "Lower tax but no RRSP room. Best if RRSP already maximized.",
    },
    {
      id: "scen_003",
      label: "Salary Heavy",
      salary: 228000,
      dividends: 0,
      totalTax: 106200,
      rrspRoom: 41040,
      cppCost: 6414,
      effectiveRate: 46.58,
      notes: "Higher tax now but builds RRSP room for future deferral.",
    },
  ],
  recommendation: "scen_001",
  lastReviewed: "2026-01-15",
  nextReview: "2026-10-01",
};
