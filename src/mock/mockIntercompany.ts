/**
 * Mock intercompany transactions and consolidated ledger data.
 */

export interface EntityRef {
  entityId: string;
  entityName: string;
}

export interface IntercompanyTransaction {
  id: string;
  type: string;
  lender?: EntityRef;
  borrower?: EntityRef;
  from?: EntityRef;
  to?: EntityRef;
  principal?: number;
  interestRate?: number;
  balance?: number;
  amount?: number;
  currency: string;
  date: string;
  status: string;
  eliminationStatus: string;
  notes?: string;
}

export const MOCK_INTERCOMPANY_TRANSACTIONS: IntercompanyTransaction[] = [
  { id: "ic_001", type: "Loan", lender: { entityId: "ent_001", entityName: "Hartwell Holdings Inc." }, borrower: { entityId: "ent_002", entityName: "Hartwell Family Trust" }, principal: 2_000_000, interestRate: 2, balance: 2_000_000, currency: "CAD", date: "2022-01-15", status: "Active", eliminationStatus: "Pending Elimination", notes: "Prescribed rate loan for income splitting" },
  { id: "ic_002", type: "Capital Contribution", from: { entityId: "ent_001", entityName: "Hartwell Holdings Inc." }, to: { entityId: "ent_003", entityName: "RH Real Estate LP" }, amount: 500_000, currency: "CAD", date: "2026-01-20", status: "Settled", eliminationStatus: "Eliminated" },
  { id: "ic_003", type: "Dividend", from: { entityId: "ent_001", entityName: "Hartwell Holdings Inc." }, to: { entityId: "ent_002", entityName: "Hartwell Family Trust" }, amount: 120_000, currency: "CAD", date: "2025-12-15", status: "Settled", eliminationStatus: "Eliminated" },
  { id: "ic_004", type: "Management Fee", from: { entityId: "ent_002", entityName: "Hartwell Family Trust" }, to: { entityId: "ent_001", entityName: "Hartwell Holdings Inc." }, amount: 24_000, currency: "CAD", date: "2026-02-01", status: "Active", eliminationStatus: "Pending Elimination" },
  { id: "ic_005", type: "Loan", lender: { entityId: "ent_001", entityName: "Hartwell Holdings Inc." }, borrower: { entityId: "ent_003", entityName: "RH Real Estate LP" }, principal: 840_000, interestRate: 2, balance: 840_000, currency: "CAD", date: "2024-06-01", status: "Active", eliminationStatus: "Pending Elimination" },
  { id: "ic_006", type: "Cost Sharing", from: { entityId: "ent_001", entityName: "Hartwell Holdings Inc." }, to: { entityId: "ent_002", entityName: "Hartwell Family Trust" }, amount: 18_000, currency: "CAD", date: "2026-01-31", status: "Settled", eliminationStatus: "Eliminated" },
  { id: "ic_007", type: "Return of Capital", from: { entityId: "ent_003", entityName: "RH Real Estate LP" }, to: { entityId: "ent_001", entityName: "Hartwell Holdings Inc." }, amount: 200_000, currency: "CAD", date: "2025-11-20", status: "Settled", eliminationStatus: "Eliminated" },
  { id: "ic_008", type: "Intercompany Payable", from: { entityId: "ent_004", entityName: "RH US Holdings LLC" }, to: { entityId: "ent_001", entityName: "Hartwell Holdings Inc." }, amount: 45_000, currency: "USD", date: "2026-02-15", status: "Active", eliminationStatus: "Pending Elimination" },
  { id: "ic_009", type: "Dividend", from: { entityId: "ent_003", entityName: "RH Real Estate LP" }, to: { entityId: "ent_001", entityName: "Hartwell Holdings Inc." }, amount: 85_000, currency: "CAD", date: "2025-09-30", status: "Settled", eliminationStatus: "Eliminated" },
  { id: "ic_010", type: "Capital Contribution", from: { entityId: "ent_002", entityName: "Hartwell Family Trust" }, to: { entityId: "ent_006", entityName: "Hartwell 2024 Trust" }, amount: 180_000, currency: "CAD", date: "2026-02-10", status: "Settled", eliminationStatus: "N/A" },
];

export type LedgerSource = "Bank Feed" | "Manual" | "AI Agent" | "Payroll" | "Bill Pay" | "Investment" | "Intercompany" | "Adjustment";

export interface LedgerTransaction {
  id: string;
  date: string;
  entityId: string;
  entityName: string;
  reference: string;
  description: string;
  accountCode: string;
  accountName: string;
  debit: number | null;
  credit: number | null;
  runningBalance: number;
  source: LedgerSource;
  status: string;
  flagged?: boolean;
}

/** 30+ ledger transactions for consolidated view (includes refs linked from Household Book income entries) */
export const MOCK_LEDGER_TRANSACTIONS: LedgerTransaction[] = [
  { id: "led_je101_a", date: "2026-01-15", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "JE-2026-0101", description: "Eligible dividend — Hartwell Holdings Inc.", accountCode: "4100", accountName: "Dividend Income", debit: 84000, credit: null, runningBalance: 84000, source: "Manual", status: "Posted" },
  { id: "led_je101_b", date: "2026-01-15", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "JE-2026-0101", description: "Eligible dividend — Hartwell Holdings Inc.", accountCode: "1000", accountName: "Cash (RBC)", debit: null, credit: 84000, runningBalance: 0, source: "Manual", status: "Posted" },
  { id: "led_je201_a", date: "2026-02-28", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "JE-2026-0201", description: "Salary — Director fee", accountCode: "6000", accountName: "Wage Expense", debit: 24000, credit: null, runningBalance: -24000, source: "Payroll", status: "Posted" },
  { id: "led_je201_b", date: "2026-02-28", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "JE-2026-0201", description: "Salary — Director fee", accountCode: "1000", accountName: "Cash (RBC)", debit: null, credit: 16842, runningBalance: 0, source: "Payroll", status: "Posted" },
  { id: "led_je201_c", date: "2026-02-28", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "JE-2026-0201", description: "Salary — Director fee", accountCode: "2120", accountName: "Income Tax Payable", debit: null, credit: 7158, runningBalance: 0, source: "Payroll", status: "Posted" },
  { id: "led_001", date: "2026-02-28", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "JE-2026-0842", description: "Bi-weekly payroll run — Feb 28, 2026", accountCode: "6000", accountName: "Wage Expense", debit: 24200, credit: null, runningBalance: -24200, source: "Payroll", status: "Posted" },
  { id: "led_002", date: "2026-02-28", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "JE-2026-0842", description: "Bi-weekly payroll run — Feb 28, 2026", accountCode: "2100", accountName: "CPP Payable", debit: null, credit: 1210, runningBalance: -22990, source: "Payroll", status: "Posted" },
  { id: "led_003", date: "2026-02-28", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "JE-2026-0842", description: "Bi-weekly payroll run — Feb 28, 2026", accountCode: "2110", accountName: "EI Payable", debit: null, credit: 384, runningBalance: -22606, source: "Payroll", status: "Posted" },
  { id: "led_004", date: "2026-02-28", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "JE-2026-0842", description: "Bi-weekly payroll run — Feb 28, 2026", accountCode: "2120", accountName: "Income Tax Payable", debit: null, credit: 5082, runningBalance: -17524, source: "Payroll", status: "Posted" },
  { id: "led_005", date: "2026-02-28", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "JE-2026-0842", description: "Bi-weekly payroll run — Feb 28, 2026", accountCode: "1000", accountName: "Cash (RBC)", debit: null, credit: 17524, runningBalance: 0, source: "Payroll", status: "Posted" },
  { id: "led_006", date: "2026-02-27", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "BF-284721", description: "Bank feed — ACH credit INVOICEPAY", accountCode: "1000", accountName: "Cash (RBC)", debit: 5200, credit: null, runningBalance: 5200, source: "Bank Feed", status: "Posted" },
  { id: "led_007", date: "2026-02-27", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "BF-284721", description: "Bank feed — ACH credit INVOICEPAY", accountCode: "4000", accountName: "Revenue", debit: null, credit: 5200, runningBalance: 0, source: "Bank Feed", status: "Posted" },
  { id: "led_008", date: "2026-02-26", entityId: "ent_002", entityName: "Hartwell Family Trust", reference: "BP-2026-089", description: "Bill pay — Crestwood Property Mgmt", accountCode: "5100", accountName: "Property Mgmt", debit: 8400, credit: null, runningBalance: -8400, source: "Bill Pay", status: "Posted" },
  { id: "led_009", date: "2026-02-26", entityId: "ent_002", entityName: "Hartwell Family Trust", reference: "BP-2026-089", description: "Bill pay — Crestwood Property Mgmt", accountCode: "1000", accountName: "Cash (RBC)", debit: null, credit: 8400, runningBalance: 0, source: "Bill Pay", status: "Posted" },
  { id: "led_010", date: "2026-02-25", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "INV-2026-012", description: "Dividend received — Northleaf PE III", accountCode: "1000", accountName: "Cash (RBC)", debit: 18400, credit: null, runningBalance: 18400, source: "Investment", status: "Posted" },
  { id: "led_011", date: "2026-02-25", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "INV-2026-012", description: "Dividend received — Northleaf PE III", accountCode: "4100", accountName: "Investment Income", debit: null, credit: 18400, runningBalance: 0, source: "Investment", status: "Posted" },
  { id: "led_012", date: "2026-02-24", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "IC-2026-003", description: "Intercompany — Management fee to Holdco", accountCode: "3100", accountName: "IC Receivable", debit: 24000, credit: null, runningBalance: 24000, source: "Intercompany", status: "Posted" },
  { id: "led_013", date: "2026-02-24", entityId: "ent_002", entityName: "Hartwell Family Trust", reference: "IC-2026-003", description: "Intercompany — Management fee to Holdco", accountCode: "5000", accountName: "Management Fee Expense", debit: 24000, credit: null, runningBalance: -24000, source: "Intercompany", status: "Posted" },
  { id: "led_014", date: "2026-02-24", entityId: "ent_002", entityName: "Hartwell Family Trust", reference: "IC-2026-003", description: "Intercompany — Management fee to Holdco", accountCode: "3200", accountName: "IC Payable", debit: null, credit: 24000, runningBalance: 0, source: "Intercompany", status: "Posted" },
  { id: "led_015", date: "2026-02-24", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "IC-2026-003", description: "Intercompany — Management fee to Holdco", accountCode: "3100", accountName: "IC Receivable", debit: null, credit: 24000, runningBalance: 0, source: "Intercompany", status: "Posted" },
  { id: "led_016", date: "2026-02-23", entityId: "ent_003", entityName: "RH Real Estate LP", reference: "MAN-2026-044", description: "Manual adjustment — Accrual reversal", accountCode: "2200", accountName: "Accrued Expenses", debit: 4200, credit: null, runningBalance: -4200, source: "Manual", status: "Posted" },
  { id: "led_017", date: "2026-02-23", entityId: "ent_003", entityName: "RH Real Estate LP", reference: "MAN-2026-044", description: "Manual adjustment — Accrual reversal", accountCode: "5300", accountName: "Utilities", debit: null, credit: 4200, runningBalance: 0, source: "Manual", status: "Posted" },
  { id: "led_018", date: "2026-02-22", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "AI-2026-891", description: "AI Agent — Auto-categorized bank transaction", accountCode: "5100", accountName: "Fuel Expense", debit: 284, credit: null, runningBalance: -284, source: "AI Agent", status: "Posted" },
  { id: "led_019", date: "2026-02-22", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "AI-2026-891", description: "AI Agent — Auto-categorized bank transaction", accountCode: "1000", accountName: "Cash (RBC)", debit: null, credit: 284, runningBalance: 0, source: "AI Agent", status: "Posted" },
  { id: "led_020", date: "2026-02-21", entityId: "ent_002", entityName: "Hartwell Family Trust", reference: "JE-2026-0831", description: "Payroll — Household staff", accountCode: "6000", accountName: "Wage Expense", debit: 18200, credit: null, runningBalance: -18200, source: "Payroll", status: "Posted" },
  { id: "led_021", date: "2026-02-21", entityId: "ent_002", entityName: "Hartwell Family Trust", reference: "JE-2026-0831", description: "Payroll — Household staff", accountCode: "1000", accountName: "Cash (RBC)", debit: null, credit: 18200, runningBalance: 0, source: "Payroll", status: "Posted" },
  { id: "led_022", date: "2026-02-20", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "BF-284655", description: "Bank feed — Wire to Northleaf Capital", accountCode: "1500", accountName: "Investments — PE", debit: 400000, credit: null, runningBalance: 400000, source: "Bank Feed", status: "Posted" },
  { id: "led_023", date: "2026-02-20", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "BF-284655", description: "Bank feed — Wire to Northleaf Capital", accountCode: "1000", accountName: "Cash (RBC)", debit: null, credit: 400000, runningBalance: 0, source: "Bank Feed", status: "Posted" },
  { id: "led_024", date: "2026-02-19", entityId: "ent_003", entityName: "RH Real Estate LP", reference: "BP-2026-087", description: "Bill pay — Property insurance", accountCode: "5120", accountName: "Insurance", debit: 3200, credit: null, runningBalance: -3200, source: "Bill Pay", status: "Posted" },
  { id: "led_025", date: "2026-02-19", entityId: "ent_003", entityName: "RH Real Estate LP", reference: "BP-2026-087", description: "Bill pay — Property insurance", accountCode: "1000", accountName: "Cash (RBC)", debit: null, credit: 3200, runningBalance: 0, source: "Bill Pay", status: "Posted" },
  { id: "led_026", date: "2026-02-18", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "MAN-2026-041", description: "Manual — Year-end accrual", accountCode: "5300", accountName: "Utilities", debit: 1200, credit: null, runningBalance: -1200, source: "Manual", status: "Pending" },
  { id: "led_027", date: "2026-02-18", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", reference: "MAN-2026-041", description: "Manual — Year-end accrual", accountCode: "2200", accountName: "Accrued Expenses", debit: null, credit: 1200, runningBalance: 0, source: "Manual", status: "Pending" },
  { id: "led_028", date: "2026-02-17", entityId: "ent_004", entityName: "RH US Holdings LLC", reference: "BF-284501", description: "Bank feed — USD dividend", accountCode: "1000", accountName: "Cash (USD)", debit: 8500, credit: null, runningBalance: 8500, source: "Bank Feed", status: "Posted" },
  { id: "led_029", date: "2026-02-17", entityId: "ent_004", entityName: "RH US Holdings LLC", reference: "BF-284501", description: "Bank feed — USD dividend", accountCode: "4100", accountName: "Investment Income", debit: null, credit: 8500, runningBalance: 0, source: "Bank Feed", status: "Posted" },
  { id: "led_030", date: "2026-02-15", entityId: "ent_002", entityName: "Hartwell Family Trust", reference: "REV-2026-001", description: "Reversing: Manual — Year-end accrual", accountCode: "2200", accountName: "Accrued Expenses", debit: 800, credit: null, runningBalance: 800, source: "Adjustment", status: "Reversed" },
  { id: "led_031", date: "2026-02-15", entityId: "ent_002", entityName: "Hartwell Family Trust", reference: "REV-2026-001", description: "Reversing: Manual — Year-end accrual", accountCode: "5300", accountName: "Utilities", debit: null, credit: 800, runningBalance: 0, source: "Adjustment", status: "Reversed" },
];

/** CoA accounts for ledger filter dropdown (grouped) */
export const MOCK_COA_ACCOUNTS = [
  { code: "1000", name: "Cash (RBC)", group: "Assets" },
  { code: "1500", name: "Investments — PE", group: "Assets" },
  { code: "2100", name: "CPP Payable", group: "Liabilities" },
  { code: "2110", name: "EI Payable", group: "Liabilities" },
  { code: "2120", name: "Income Tax Payable", group: "Liabilities" },
  { code: "2200", name: "Accrued Expenses", group: "Liabilities" },
  { code: "3100", name: "IC Receivable", group: "Assets" },
  { code: "3200", name: "IC Payable", group: "Liabilities" },
  { code: "4000", name: "Revenue", group: "Revenue" },
  { code: "4100", name: "Investment Income", group: "Revenue" },
  { code: "5100", name: "Fuel Expense", group: "Expenses" },
  { code: "5120", name: "Insurance", group: "Expenses" },
  { code: "5300", name: "Utilities", group: "Expenses" },
  { code: "6000", name: "Wage Expense", group: "Expenses" },
  { code: "5000", name: "Management Fee Expense", group: "Expenses" },
];
