export type DocumentStatus = "Uploaded" | "Processing" | "Extracted" | "Needs Review" | "Approved" | "Rejected";
export type RowStatus = "Approved" | "Needs Review" | "Pending" | "Rejected" | "Edited";

export interface DocumentMeta {
  id: string;
  clientId: string;
  clientName: string;
  engagementId?: string;
  name: string;
  type: "Bank Statement" | "Invoice" | "Receipt" | "Trial Balance" | "Tax Form";
  uploadedBy: string;
  uploadedAt: string;
  pageCount: number;
  status: DocumentStatus;
  extractionStatus: string;
  overallConfidence: number;
  totalRows: number;
  approvedRows: number;
  flaggedRows: number;
  rejectedRows: number;
  pendingRows: number;
  pushedToLedger: boolean;
  pushedAt: string | null;
  reviewedBy: string | null;
}

export interface HeaderField {
  field: string;
  value: string;
  confidence: number;
  status: RowStatus;
}

export interface TransactionRow {
  id: string;
  rowNum: number;
  date: string;
  description: string;
  debit: number | null;
  credit: number | null;
  balance: string;
  category: string;
  coaAccount: string;
  confidence: number;
  status: RowStatus;
  edited?: boolean;
}

const CATEGORIES = [
  "Fuel & Transport", "Office Supplies", "Payroll", "Utilities", "Professional Fees",
  "Travel & Entertainment", "Equipment", "Software/SaaS", "Revenue", "Travel", "Uncategorized", "Other",
];
const COA_ACCOUNTS = [
  "1000 - Cash", "4000 - Revenue", "5100 - Fuel Expenses", "5200 - Office Expense", "5300 - Utilities",
  "5400 - Software/SaaS", "5500 - Travel", "6000 - Payroll Expense", "7000 - Professional Fees", "—",
];

export const MOCK_HEADER_FIELDS: HeaderField[] = [
  { field: "Bank Name", value: "First Natl", confidence: 98, status: "Approved" },
  { field: "Account Number", value: "****4821", confidence: 96, status: "Approved" },
  { field: "Statement Period", value: "Oct 1–31 '24", confidence: 94, status: "Approved" },
  { field: "Opening Balance", value: "$24,350.00", confidence: 99, status: "Approved" },
  { field: "Closing Balance", value: "$31,204.50", confidence: 99, status: "Approved" },
  { field: "Total Credits", value: "$18,450.00", confidence: 87, status: "Approved" },
  { field: "Total Debits", value: "$11,595.50", confidence: 85, status: "Approved" },
  { field: "Currency", value: "USD", confidence: 99, status: "Approved" },
  { field: "Account Type", value: "Checking", confidence: 91, status: "Approved" },
  { field: "Client Name (OCR)", value: "Brightside", confidence: 72, status: "Needs Review" },
];

export const MOCK_TRANSACTIONS: TransactionRow[] = [
  { id: "row_1", rowNum: 1, date: "10/01", description: "Opening Balance", debit: null, credit: null, balance: "24,350.00", category: "—", coaAccount: "1000", confidence: 99, status: "Approved" },
  { id: "row_2", rowNum: 2, date: "10/01", description: "ACH CREDIT INVOICEPAY", debit: null, credit: 5000, balance: "29,350.00", category: "Revenue", coaAccount: "4000", confidence: 94, status: "Approved" },
  { id: "row_3", rowNum: 3, date: "10/03", description: "SHELL OIL #4821 HOUSTON", debit: 284.50, credit: null, balance: "29,065.50", category: "Fuel & Transport", coaAccount: "5100", confidence: 91, status: "Approved" },
  { id: "row_4", rowNum: 4, date: "10/05", description: "OFFICE DEPOT #221", debit: 127.80, credit: null, balance: "28,937.70", category: "Office Supplies", coaAccount: "5200", confidence: 88, status: "Approved" },
  { id: "row_5", rowNum: 5, date: "10/07", description: "ACH PAYROLL DIRECT DEP", debit: 8200, credit: null, balance: "20,737.70", category: "Payroll", coaAccount: "6000", confidence: 96, status: "Approved" },
  { id: "row_6", rowNum: 6, date: "10/08", description: "AMAZON WEB SERVICES", debit: 340, credit: null, balance: "20,397.70", category: "Software/SaaS", coaAccount: "5400", confidence: 85, status: "Approved" },
  { id: "row_7", rowNum: 7, date: "10/10", description: "CHEVRON #0042 DALLAS", debit: 198.30, credit: null, balance: "20,199.40", category: "Fuel & Transport", coaAccount: "5100", confidence: 89, status: "Approved" },
  { id: "row_8", rowNum: 8, date: "10/11", description: "MISC DEBIT 00291-X", debit: 450, credit: null, balance: "19,749.40", category: "Uncategorized", coaAccount: "—", confidence: 47, status: "Needs Review" },
  { id: "row_9", rowNum: 9, date: "10/12", description: "ACH CREDIT CLIENTPAY02", debit: null, credit: 7200, balance: "26,949.40", category: "Revenue", coaAccount: "4000", confidence: 92, status: "Approved" },
  { id: "row_10", rowNum: 10, date: "10/14", description: "ENTERPRISE RENT A CAR", debit: 312, credit: null, balance: "26,637.40", category: "Travel", coaAccount: "5500", confidence: 83, status: "Approved" },
  { id: "row_11", rowNum: 11, date: "10/15", description: "AT&T BUSINESS SVC", debit: 189, credit: null, balance: "26,448.40", category: "Utilities", coaAccount: "5300", confidence: 95, status: "Approved" },
  { id: "row_12", rowNum: 12, date: "10/17", description: "VENDOR PMT REF#99A", debit: 1200, credit: null, balance: "25,248.40", category: "Uncategorized", coaAccount: "—", confidence: 61, status: "Needs Review" },
  { id: "row_13", rowNum: 13, date: "10/18", description: "USPS POSTAGE", debit: 43.20, credit: null, balance: "25,205.20", category: "Office Supplies", coaAccount: "5200", confidence: 79, status: "Pending" },
  { id: "row_14", rowNum: 14, date: "10/21", description: "ACH CREDIT INVOICEPAY", debit: null, credit: 4250, balance: "29,455.20", category: "Revenue", coaAccount: "4000", confidence: 91, status: "Approved" },
  { id: "row_15", rowNum: 15, date: "10/22", description: "BP GAS STATION", debit: 221.40, credit: null, balance: "29,233.80", category: "Fuel & Transport", coaAccount: "5100", confidence: 87, status: "Approved" },
  { id: "row_16", rowNum: 16, date: "10/23", description: "STAPLES #0892", debit: 88.60, credit: null, balance: "29,145.20", category: "Office Supplies", coaAccount: "5200", confidence: 82, status: "Approved" },
  { id: "row_17", rowNum: 17, date: "10/24", description: "INT TRANSFER 2019-X", debit: 3000, credit: null, balance: "26,145.20", category: "Uncategorized", coaAccount: "—", confidence: 54, status: "Needs Review" },
  { id: "row_18", rowNum: 18, date: "10/25", description: "GOOGLE WORKSPACE", debit: 72, credit: null, balance: "26,073.20", category: "Software/SaaS", coaAccount: "5400", confidence: 93, status: "Approved" },
  { id: "row_19", rowNum: 19, date: "10/28", description: "ACH CREDIT CLIENTPAY03", debit: null, credit: 2000, balance: "28,073.20", category: "Revenue", coaAccount: "4000", confidence: 88, status: "Approved" },
  { id: "row_20", rowNum: 20, date: "10/31", description: "Closing Balance", debit: null, credit: null, balance: "31,204.50", category: "—", coaAccount: "—", confidence: 99, status: "Approved" },
];

const DOCS: DocumentMeta[] = [
  {
    id: "doc1",
    clientId: "c1",
    clientName: "Brightside Logistics LLC",
    engagementId: "eng_001",
    name: "Bank_Statement_Oct_2024.pdf",
    type: "Bank Statement",
    uploadedBy: "James Miller",
    uploadedAt: "2024-10-28T09:15:00",
    pageCount: 3,
    status: "Needs Review",
    extractionStatus: "Complete",
    overallConfidence: 91,
    totalRows: 47,
    approvedRows: 40,
    flaggedRows: 3,
    rejectedRows: 2,
    pendingRows: 2,
    pushedToLedger: false,
    pushedAt: null,
    reviewedBy: null,
  },
  {
    id: "doc2",
    clientId: "c1",
    clientName: "Brightside Logistics LLC",
    name: "Invoice_1042_Acme.pdf",
    type: "Invoice",
    uploadedBy: "James Miller",
    uploadedAt: "2024-10-28T08:42:00",
    pageCount: 1,
    status: "Needs Review",
    extractionStatus: "Complete",
    overallConfidence: 87,
    totalRows: 12,
    approvedRows: 8,
    flaggedRows: 2,
    rejectedRows: 0,
    pendingRows: 2,
    pushedToLedger: false,
    pushedAt: null,
    reviewedBy: null,
  },
  {
    id: "doc3",
    clientId: "c2",
    clientName: "NovaTech Solutions",
    name: "Q3_Trial_Balance.xlsx",
    type: "Trial Balance",
    uploadedBy: "Amelia Chen",
    uploadedAt: "2024-10-27T16:20:00",
    pageCount: 1,
    status: "Approved",
    extractionStatus: "Complete",
    overallConfidence: 100,
    totalRows: 24,
    approvedRows: 24,
    flaggedRows: 0,
    rejectedRows: 0,
    pendingRows: 0,
    pushedToLedger: true,
    pushedAt: "2024-10-28T10:00:00",
    reviewedBy: "Amelia Chen",
  },
  {
    id: "doc4",
    clientId: "c3",
    clientName: "Harborview Clinic",
    name: "Receipts_Sept.pdf",
    type: "Receipt",
    uploadedBy: "Priya Rao",
    uploadedAt: "2024-10-26T11:00:00",
    pageCount: 5,
    status: "Rejected",
    extractionStatus: "Failed",
    overallConfidence: 45,
    totalRows: 0,
    approvedRows: 0,
    flaggedRows: 0,
    rejectedRows: 0,
    pendingRows: 0,
    pushedToLedger: false,
    pushedAt: null,
    reviewedBy: null,
  },
  {
    id: "doc5",
    clientId: "c1",
    clientName: "Brightside Logistics LLC",
    name: "Contract_Service_Agreement.pdf",
    type: "Bank Statement",
    uploadedBy: "James Miller",
    uploadedAt: "2024-10-25T14:30:00",
    pageCount: 4,
    status: "Approved",
    extractionStatus: "Complete",
    overallConfidence: 92,
    totalRows: 0,
    approvedRows: 0,
    flaggedRows: 0,
    rejectedRows: 0,
    pendingRows: 0,
    pushedToLedger: false,
    pushedAt: null,
    reviewedBy: null,
  },
  {
    id: "doc6",
    clientId: "c4",
    clientName: "Summit Manufacturing",
    name: "Payroll_Summary_Q3.pdf",
    type: "Bank Statement",
    uploadedBy: "Marcus Lee",
    uploadedAt: "2024-10-24T10:15:00",
    pageCount: 2,
    status: "Processing",
    extractionStatus: "Processing",
    overallConfidence: 0,
    totalRows: 0,
    approvedRows: 0,
    flaggedRows: 0,
    rejectedRows: 0,
    pendingRows: 0,
    pushedToLedger: false,
    pushedAt: null,
    reviewedBy: null,
  },
  {
    id: "doc7",
    clientId: "c5",
    clientName: "Evergreen Retail Co.",
    name: "Vendor_Invoice_8821.pdf",
    type: "Invoice",
    uploadedBy: "Amelia Chen",
    uploadedAt: "2024-10-23T15:45:00",
    pageCount: 1,
    status: "Needs Review",
    extractionStatus: "Complete",
    overallConfidence: 76,
    totalRows: 8,
    approvedRows: 5,
    flaggedRows: 2,
    rejectedRows: 0,
    pendingRows: 1,
    pushedToLedger: false,
    pushedAt: null,
    reviewedBy: null,
  },
  {
    id: "doc8",
    clientId: "c2",
    clientName: "NovaTech Solutions",
    name: "Bank_Reconciliation_Sept.pdf",
    type: "Bank Statement",
    uploadedBy: "James Miller",
    uploadedAt: "2024-10-22T09:00:00",
    pageCount: 2,
    status: "Approved",
    extractionStatus: "Complete",
    overallConfidence: 95,
    totalRows: 32,
    approvedRows: 32,
    flaggedRows: 0,
    rejectedRows: 0,
    pendingRows: 0,
    pushedToLedger: true,
    pushedAt: "2024-10-23T11:00:00",
    reviewedBy: "James Miller",
  },
];

export function getDocumentById(id: string): DocumentMeta | undefined {
  return DOCS.find((d) => d.id === id);
}

export function getTransactionsForDocument(docId: string): TransactionRow[] {
  if (docId === "doc1") return [...MOCK_TRANSACTIONS];
  return [];
}

export function getHeaderFieldsForDocument(docId: string): HeaderField[] {
  if (docId === "doc1") return [...MOCK_HEADER_FIELDS];
  return [];
}

export { CATEGORIES, COA_ACCOUNTS };
