/**
 * Mock vendors and 1099/T4A data for family office.
 */

export type TaxIdStatus = "W-9 On File" | "W-8 On File" | "Missing" | "Expired" | "Requested";

export interface Vendor {
  id: string;
  name: string;
  category: string;
  taxId: string;
  taxIdStatus: TaxIdStatus;
  entityId: string;
  entityName: string;
  ytdPayments: number;
  lastPayment: { amount: number; date: string };
  requires1099: boolean;
  t4aRequired: boolean;
  status: "Active" | "Inactive";
  bankInfo: string;
  contactEmail: string;
  contactPhone?: string;
  notes?: string;
  paymentMethod: "ACH" | "Check" | "Wire" | "Credit Card";
  /** For 1099 summary: Pending | Ready to File | Filed */
  filingStatus?: string;
}

export const MOCK_VENDORS: Vendor[] = [
  { id: "vend_001", name: "Crestwood Property Management", category: "Property Management", taxId: "****4821", taxIdStatus: "W-9 On File", entityId: "ent_003", entityName: "RH Real Estate LP", ytdPayments: 84000, lastPayment: { amount: 8400, date: "2026-02-28" }, requires1099: true, t4aRequired: false, status: "Active", bankInfo: "ACH on file", contactEmail: "billing@crestwood.ca", notes: "Annual contract. Invoice 25th of each month.", paymentMethod: "ACH", filingStatus: "Ready to File" },
  { id: "vend_002", name: "Thornton & Associates LLP", category: "Professional Services", taxId: "****9012", taxIdStatus: "W-9 On File", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", ytdPayments: 62000, lastPayment: { amount: 8500, date: "2026-02-15" }, requires1099: true, t4aRequired: false, status: "Active", bankInfo: "Wire", contactEmail: "accounts@thorntonlaw.ca", paymentMethod: "Wire", filingStatus: "Ready to File" },
  { id: "vend_003", name: "Maple Leaf Accounting Inc.", category: "Professional Services", taxId: "****3344", taxIdStatus: "W-8 On File", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", ytdPayments: 28000, lastPayment: { amount: 4000, date: "2026-01-31" }, requires1099: false, t4aRequired: true, status: "Active", bankInfo: "ACH on file", contactEmail: "ap@mapleleafca.com", paymentMethod: "ACH", filingStatus: "Pending" },
  { id: "vend_004", name: "Forest Hill Landscaping Co.", category: "Household", taxId: "****5566", taxIdStatus: "Missing", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", ytdPayments: 42000, lastPayment: { amount: 3500, date: "2026-02-20" }, requires1099: true, t4aRequired: false, status: "Active", bankInfo: "Check", contactEmail: "foresthill.landscape@gmail.com", paymentMethod: "Check", filingStatus: "Pending" },
  { id: "vend_005", name: "Premier Insurance Brokers", category: "Professional Services", taxId: "****7788", taxIdStatus: "W-9 On File", entityId: "ent_002", entityName: "Hartwell Family Trust", ytdPayments: 18500, lastPayment: { amount: 4200, date: "2026-02-01" }, requires1099: true, t4aRequired: false, status: "Active", bankInfo: "ACH on file", contactEmail: "billing@premierins.ca", paymentMethod: "ACH", filingStatus: "Ready to File" },
  { id: "vend_006", name: "TechSupport Pro Inc.", category: "Professional Services", taxId: "****9900", taxIdStatus: "Expired", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", ytdPayments: 18000, lastPayment: { amount: 1500, date: "2026-02-28" }, requires1099: true, t4aRequired: false, status: "Active", bankInfo: "Credit card on file", contactEmail: "billing@techsupportpro.com", paymentMethod: "Credit Card", filingStatus: "Pending" },
  { id: "vend_007", name: "Hartley Art Advisory", category: "Personal", taxId: "****1122", taxIdStatus: "W-9 On File", entityId: "ent_002", entityName: "Hartwell Family Trust", ytdPayments: 24000, lastPayment: { amount: 12000, date: "2025-12-15" }, requires1099: true, t4aRequired: false, status: "Active", bankInfo: "Wire", contactEmail: "info@hartleyart.com", paymentMethod: "Wire", filingStatus: "Filed" },
  { id: "vend_008", name: "Global Travel Concierge", category: "Personal", taxId: "****3344", taxIdStatus: "W-8 On File", entityId: "ent_002", entityName: "Hartwell Family Trust", ytdPayments: 8500, lastPayment: { amount: 2100, date: "2026-01-10" }, requires1099: false, t4aRequired: true, status: "Active", bankInfo: "ACH on file", contactEmail: "accounts@globaltravel.ca", paymentMethod: "ACH", filingStatus: "Pending" },
  { id: "vend_009", name: "SickKids Foundation", category: "Charitable", taxId: "****5566", taxIdStatus: "W-9 On File", entityId: "ent_005", entityName: "Hartwell Foundation", ytdPayments: 50000, lastPayment: { amount: 50000, date: "2026-01-15" }, requires1099: false, t4aRequired: false, status: "Active", bankInfo: "Wire", contactEmail: "donations@sickkids.ca", paymentMethod: "Wire" },
  { id: "vend_010", name: "Muskoka Property Care", category: "Maintenance", taxId: "****7788", taxIdStatus: "Missing", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", ytdPayments: 22000, lastPayment: { amount: 5500, date: "2026-02-25" }, requires1099: true, t4aRequired: false, status: "Active", bankInfo: "Check", contactEmail: "muskokacare@outlook.com", paymentMethod: "Check", filingStatus: "Pending" },
  { id: "vend_011", name: "Estate Manager Placement Agency", category: "Household", taxId: "****9900", taxIdStatus: "W-9 On File", entityId: "ent_002", entityName: "Hartwell Family Trust", ytdPayments: 12000, lastPayment: { amount: 6000, date: "2025-11-20" }, requires1099: true, t4aRequired: false, status: "Active", bankInfo: "ACH on file", contactEmail: "billing@estateplacement.com", paymentMethod: "ACH", filingStatus: "Ready to File" },
  { id: "vend_012", name: "RBC Dominion Securities (Advisory)", category: "Professional Services", taxId: "****0000", taxIdStatus: "W-8 On File", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", ytdPayments: 45000, lastPayment: { amount: 11250, date: "2026-02-28" }, requires1099: false, t4aRequired: true, status: "Active", bankInfo: "Internal transfer", contactEmail: "wealth@rbc.com", paymentMethod: "Wire", filingStatus: "Pending" },
  { id: "vend_013", name: "Northland Security Services", category: "Household", taxId: "****2233", taxIdStatus: "W-9 On File", entityId: "ent_002", entityName: "Hartwell Family Trust", ytdPayments: 15600, lastPayment: { amount: 1300, date: "2026-02-28" }, requires1099: true, t4aRequired: false, status: "Active", bankInfo: "ACH on file", contactEmail: "ap@northlandsecurity.com", paymentMethod: "ACH", filingStatus: "Ready to File" },
  { id: "vend_014", name: "Chef & Table Catering", category: "Personal", taxId: "****4455", taxIdStatus: "W-9 On File", entityId: "ent_002", entityName: "Hartwell Family Trust", ytdPayments: 8200, lastPayment: { amount: 2400, date: "2026-02-14" }, requires1099: true, t4aRequired: false, status: "Active", bankInfo: "Credit card on file", contactEmail: "events@chefandtable.ca", paymentMethod: "Credit Card", filingStatus: "Ready to File" },
  { id: "vend_015", name: "Legacy Tax Advisors (Prior Year)", category: "Professional Services", taxId: "****6677", taxIdStatus: "W-9 On File", entityId: "ent_001", entityName: "Hartwell Holdings Inc.", ytdPayments: 0, lastPayment: { amount: 12000, date: "2025-04-10" }, requires1099: true, t4aRequired: false, status: "Inactive", bankInfo: "—", contactEmail: "closed@legacytax.com", paymentMethod: "Check", filingStatus: "Filed" },
];

/** Year-end filing types for Year-End Filings tab */
export interface YearEndFiling {
  id: string;
  filingType: string;
  jurisdiction: string;
  dueDate: string;
  formCount: number;
  status: "Not Started" | "Draft" | "In Progress" | "Filed";
}

export const MOCK_YEAR_END_FILINGS: YearEndFiling[] = [
  { id: "filing_001", filingType: "1099-NEC", jurisdiction: "IRS (US)", dueDate: "Jan 31, 2027", formCount: 3, status: "Not Started" },
  { id: "filing_002", filingType: "T4A", jurisdiction: "CRA (Canada)", dueDate: "Mar 31, 2027", formCount: 5, status: "Not Started" },
  { id: "filing_003", filingType: "T4 (payroll)", jurisdiction: "CRA (Canada)", dueDate: "Feb 28, 2027", formCount: 8, status: "Draft" },
];

/** Mock payment history entries for vendor View slide-over (last 12) */
export function getMockPaymentHistory(vendorId: string): { date: string; amount: number; reference: string }[] {
  const base = [
    { date: "2026-02-28", amount: 8400, reference: "BP-2026-089" },
    { date: "2026-01-28", amount: 8400, reference: "BP-2026-062" },
    { date: "2025-12-28", amount: 8400, reference: "BP-2025-098" },
    { date: "2025-11-27", amount: 8400, reference: "BP-2025-084" },
    { date: "2025-10-28", amount: 8400, reference: "BP-2025-071" },
    { date: "2025-09-26", amount: 8400, reference: "BP-2025-058" },
    { date: "2025-08-28", amount: 8400, reference: "BP-2025-045" },
    { date: "2025-07-28", amount: 8400, reference: "BP-2025-032" },
    { date: "2025-06-27", amount: 8400, reference: "BP-2025-019" },
    { date: "2025-05-28", amount: 8400, reference: "BP-2025-006" },
    { date: "2025-04-28", amount: 8400, reference: "BP-2024-098" },
    { date: "2025-03-28", amount: 8400, reference: "BP-2024-085" },
  ];
  return base;
}
