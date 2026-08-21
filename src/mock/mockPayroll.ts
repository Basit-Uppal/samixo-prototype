/**
 * Mock household payroll data for /family/payroll.
 */

export interface PayrollStaff {
  id: string;
  name: string;
  role: string;
  property: string;
  entityId: string;
  entityName: string;
  salary: number;
  payFrequency: string;
  lastPayDate: string;
  nextPayDate: string;
  ytdGross: number;
  ytdTax: number;
  ytdNet: number;
  status: string;
  employmentType: string;
  sin: string;
}

export const MOCK_PAYROLL_STAFF: PayrollStaff[] = [
  {
    id: "staff_001",
    name: "Margaret Thompson",
    role: "Estate Manager",
    property: "Forest Hill Residence",
    entityId: "ent_001",
    entityName: "Hartwell Holdings Inc.",
    salary: 95000,
    payFrequency: "Bi-weekly",
    lastPayDate: "2026-02-14",
    nextPayDate: "2026-02-28",
    ytdGross: 14615,
    ytdTax: 3288,
    ytdNet: 11327,
    status: "Active",
    employmentType: "Full-time",
    sin: "***-***-421",
  },
  {
    id: "staff_002",
    name: "Elena Vasquez",
    role: "Housekeeper",
    property: "Forest Hill Residence",
    entityId: "ent_008",
    entityName: "Personal / Lifestyle",
    salary: 52000,
    payFrequency: "Bi-weekly",
    lastPayDate: "2026-02-14",
    nextPayDate: "2026-02-28",
    ytdGross: 8000,
    ytdTax: 1800,
    ytdNet: 6200,
    status: "Active",
    employmentType: "Full-time",
    sin: "***-***-882",
  },
  {
    id: "staff_003",
    name: "James Wong",
    role: "Personal Assistant",
    property: "Forest Hill Residence",
    entityId: "ent_001",
    entityName: "Hartwell Holdings Inc.",
    salary: 68000,
    payFrequency: "Bi-weekly",
    lastPayDate: "2026-02-14",
    nextPayDate: "2026-02-28",
    ytdGross: 10462,
    ytdTax: 2354,
    ytdNet: 8108,
    status: "Active",
    employmentType: "Full-time",
    sin: "***-***-119",
  },
  {
    id: "staff_004",
    name: "David Okonkwo",
    role: "Driver",
    property: "Forest Hill Residence",
    entityId: "ent_008",
    entityName: "Personal / Lifestyle",
    salary: 58000,
    payFrequency: "Bi-weekly",
    lastPayDate: "2026-02-14",
    nextPayDate: "2026-02-28",
    ytdGross: 8923,
    ytdTax: 2008,
    ytdNet: 6915,
    status: "Active",
    employmentType: "Full-time",
    sin: "***-***-554",
  },
  {
    id: "staff_005",
    name: "Sophie Chen",
    role: "Nanny",
    property: "Forest Hill Residence",
    entityId: "ent_008",
    entityName: "Personal / Lifestyle",
    salary: 62000,
    payFrequency: "Bi-weekly",
    lastPayDate: "2026-02-14",
    nextPayDate: "2026-02-28",
    ytdGross: 9538,
    ytdTax: 2146,
    ytdNet: 7392,
    status: "Active",
    employmentType: "Full-time",
    sin: "***-***-667",
  },
  {
    id: "staff_006",
    name: "Marcus Webb",
    role: "Security",
    property: "Forest Hill Residence",
    entityId: "ent_008",
    entityName: "Personal / Lifestyle",
    salary: 55000,
    payFrequency: "Bi-weekly",
    lastPayDate: "2026-02-14",
    nextPayDate: "2026-02-28",
    ytdGross: 8462,
    ytdTax: 1904,
    ytdNet: 6558,
    status: "Active",
    employmentType: "Full-time",
    sin: "***-***-223",
  },
  {
    id: "staff_007",
    name: "Thomas O'Brien",
    role: "Groundskeeper",
    property: "Muskoka Cottage",
    entityId: "ent_003",
    entityName: "RH Real Estate LP",
    salary: 48000,
    payFrequency: "Bi-weekly",
    lastPayDate: "2026-02-14",
    nextPayDate: "2026-02-28",
    ytdGross: 7385,
    ytdTax: 1662,
    ytdNet: 5723,
    status: "Active",
    employmentType: "Full-time",
    sin: "***-***-991",
  },
  {
    id: "staff_008",
    name: "Claire Dubois",
    role: "Chef",
    property: "Forest Hill Residence",
    entityId: "ent_008",
    entityName: "Personal / Lifestyle",
    salary: 72000,
    payFrequency: "Bi-weekly",
    lastPayDate: "2026-02-14",
    nextPayDate: "2026-02-28",
    ytdGross: 11077,
    ytdTax: 2492,
    ytdNet: 8585,
    status: "Active",
    employmentType: "Full-time",
    sin: "***-***-334",
  },
];

export interface PayrollRun {
  id: string;
  payDate: string;
  periodStart: string;
  periodEnd: string;
  employees: number;
  gross: number;
  deductions: number;
  net: number;
  entitySummary: string;
  status: string;
}

export const MOCK_PAYROLL_HISTORY: PayrollRun[] = [
  { id: "pr_001", payDate: "2026-02-14", periodStart: "2026-02-01", periodEnd: "2026-02-14", employees: 8, gross: 24200, deductions: 6676, net: 17524, entitySummary: "3 entities", status: "Processed" },
  { id: "pr_002", payDate: "2026-01-31", periodStart: "2026-01-15", periodEnd: "2026-01-31", employees: 8, gross: 24200, deductions: 6676, net: 17524, entitySummary: "3 entities", status: "Processed" },
  { id: "pr_003", payDate: "2026-01-15", periodStart: "2026-01-01", periodEnd: "2026-01-15", employees: 8, gross: 23800, deductions: 6550, net: 17250, entitySummary: "3 entities", status: "Processed" },
  { id: "pr_004", payDate: "2025-12-31", periodStart: "2025-12-15", periodEnd: "2025-12-31", employees: 8, gross: 24200, deductions: 6676, net: 17524, entitySummary: "3 entities", status: "Processed" },
  { id: "pr_005", payDate: "2025-12-15", periodStart: "2025-12-01", periodEnd: "2025-12-15", employees: 8, gross: 24200, deductions: 6676, net: 17524, entitySummary: "3 entities", status: "Processed" },
  { id: "pr_006", payDate: "2025-11-30", periodStart: "2025-11-15", periodEnd: "2025-11-30", employees: 8, gross: 24000, deductions: 6620, net: 17380, entitySummary: "3 entities", status: "Processed" },
];

export interface TaxRemittance {
  id: string;
  remittanceType: string;
  period: string;
  amount: number;
  dueDate: string;
  status: string;
  craAccount: string;
}

export const MOCK_TAX_REMITTANCES: TaxRemittance[] = [
  { id: "tr_001", remittanceType: "Payroll Source Deductions", period: "Feb 2026", amount: 5088, dueDate: "2026-03-15", status: "Pending", craAccount: "***-****-RP-001" },
  { id: "tr_002", remittanceType: "Employer CPP", period: "Feb 2026", amount: 1210, dueDate: "2026-03-15", status: "Pending", craAccount: "***-****-RP-001" },
  { id: "tr_003", remittanceType: "Employer EI", period: "Feb 2026", amount: 537, dueDate: "2026-03-15", status: "Pending", craAccount: "***-****-RP-001" },
  { id: "tr_004", remittanceType: "Payroll Source Deductions", period: "Jan 2026", amount: 5010, dueDate: "2026-02-15", status: "Submitted", craAccount: "***-****-RP-001" },
  { id: "tr_005", remittanceType: "HST/GST", period: "Q4 2025", amount: 0, dueDate: "2026-01-31", status: "Confirmed", craAccount: "***-****-GST-001" },
];
