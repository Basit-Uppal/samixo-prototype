export interface ClientOption {
  id: string;
  name: string;
  entityType: string;
}

export const UPLOAD_CLIENTS: ClientOption[] = [
  { id: "c1", name: "Brightside Logistics LLC", entityType: "LLC" },
  { id: "c2", name: "NovaTech Solutions", entityType: "C-Corp" },
  { id: "c3", name: "Harborview Clinic", entityType: "LLC" },
  { id: "c4", name: "Summit Manufacturing", entityType: "C-Corp" },
  { id: "c5", name: "Evergreen Retail Co.", entityType: "LLC" },
  { id: "c6", name: "Keller Family Trust", entityType: "Trust" },
  { id: "c7", name: "Marco Silvano", entityType: "Individual" },
  { id: "c8", name: "Chen Dental Practice", entityType: "S-Corp" },
];

export interface DocumentTypeGroup {
  label: string;
  options: { value: string; label: string; extractHint?: string }[];
}

export const DOCUMENT_TYPE_GROUPS: DocumentTypeGroup[] = [
  {
    label: "Financial statements",
    options: [
      { value: "Bank Statement", label: "Bank Statement", extractHint: "transactions, opening/closing balances, account details" },
      { value: "Trial Balance", label: "Trial Balance", extractHint: "account codes, debit/credit balances" },
      { value: "GL Export", label: "GL Export", extractHint: "journal entries, account mapping" },
    ],
  },
  {
    label: "Tax & compliance",
    options: [
      { value: "Tax Return", label: "Tax Return" },
      { value: "W-2 / 1099", label: "W-2 / 1099" },
      { value: "Sales Tax", label: "Sales Tax Filing" },
    ],
  },
  {
    label: "Invoicing & receipts",
    options: [
      { value: "Invoice", label: "Invoice", extractHint: "line items, amounts, vendor, dates" },
      { value: "Receipt", label: "Receipt" },
    ],
  },
  {
    label: "Payroll & HR",
    options: [
      { value: "Payroll Report", label: "Payroll Report", extractHint: "pay periods, totals, tax withholdings" },
      { value: "Timesheet", label: "Timesheet" },
    ],
  },
  {
    label: "Investments & wealth",
    options: [
      { value: "Investment Report", label: "Investment Reports", extractHint: "holdings, performance, dividends, cost basis" },
    ],
  },
  {
    label: "Other",
    options: [
      { value: "Contract", label: "Contract" },
      { value: "Supporting", label: "Supporting Document" },
      { value: "Other", label: "Other" },
    ],
  },
];

export const TAX_YEARS = ["FY2025", "FY2024", "FY2023", "FY2022", "Multiple Years", "Not Applicable"];
export const REPORTING_PERIODS = ["Monthly", "Quarterly", "Annual", "YTD", "Not Applicable"];
export const RECEIVED_FROM = [
  "Client",
  "Bank/Financial Institution",
  "IRS/Tax Authority",
  "Payroll Provider",
  "Internal",
  "Third-Party Vendor",
  "Other",
];

export const TAG_SUGGESTIONS = ["Q4 2024", "Tax Season", "Bank Feed", "Urgent", "Reconciliation", "Payroll"];

export interface TeamMemberOption {
  id: string;
  name: string;
  role: string;
  initials: string;
}

export const UPLOAD_TEAM_MEMBERS: TeamMemberOption[] = [
  { id: "u1", name: "James Miller", role: "Firm Owner", initials: "JM" },
  { id: "u2", name: "Priya Menon", role: "Accountant", initials: "PM" },
  { id: "u3", name: "Amelia Chen", role: "Accountant", initials: "AC" },
  { id: "u4", name: "Derek Lau", role: "Accountant", initials: "DL" },
];

/** Existing document names per client (for duplicate detection). Key = clientId. */
export const EXISTING_DOC_NAMES_BY_CLIENT: Record<string, string[]> = {
  c1: ["Bank_Statement_Oct_2024.pdf", "Invoice_1042_Acme.pdf", "Contract_Service_Agreement.pdf"],
  c2: ["Q3_Trial_Balance.xlsx", "Bank_Reconciliation_Sept.pdf"],
  c3: ["Receipts_Sept.pdf"],
  c4: ["Payroll_Summary_Q3.pdf"],
  c5: ["Vendor_Invoice_8821.pdf"],
};

export const MAX_FILE_SIZE_MB = 50;
export const MAX_FILES = 10;
export const ACCEPTED_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png", ".xlsx", ".csv", ".docx"];
