export type EngagementType =
  | "Tax Prep (Individual)"
  | "Tax Prep (Business)"
  | "Bookkeeping"
  | "Advisory"
  | "Audit"
  | "Payroll"
  | "Wealth Management"
  | "Audit & Assurance"
  | "Advisory / CFO Services"
  | "Payroll Processing";

export type EngagementStatus = "Draft" | "Active" | "In Review" | "Awaiting Sign-off" | "Closed";

export type FeeType = "Fixed" | "Monthly Retainer" | "Hourly";

export interface Engagement {
  id: string;
  name: string;
  clientId: string;
  clientName: string;
  clientEntity: string;
  type: EngagementType;
  taxYear: string;
  assignedTo: { id: string; name: string; initials: string };
  startDate: string;
  dueDate: string;
  fee: number;
  feeType: FeeType;
  status: EngagementStatus;
  progress: number;
  tasksTotal: number;
  tasksCompleted: number;
  engagementLetterSigned: boolean;
  invoiced: number;
  paid: number;
  outstanding: number;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export const MOCK_ENGAGEMENTS: Engagement[] = [
  {
    id: "eng_001",
    name: "FY2024 Business Tax Return",
    clientId: "c1",
    clientName: "Brightside Logistics LLC",
    clientEntity: "LLC",
    type: "Tax Prep (Business)",
    taxYear: "FY2024",
    assignedTo: { id: "u2", name: "Priya Menon", initials: "PM" },
    startDate: "2024-10-01",
    dueDate: "2025-03-15",
    fee: 3200,
    feeType: "Fixed",
    status: "Active",
    progress: 60,
    tasksTotal: 5,
    tasksCompleted: 3,
    engagementLetterSigned: true,
    invoiced: 1600,
    paid: 1600,
    outstanding: 1600,
    tenantId: "tenant_001",
    createdAt: "2024-10-01",
    updatedAt: "2024-11-20",
  },
  {
    id: "eng_002",
    name: "Monthly Bookkeeping — Oct 2024",
    clientId: "c1",
    clientName: "Brightside Logistics LLC",
    clientEntity: "LLC",
    type: "Bookkeeping",
    taxYear: "FY2024",
    assignedTo: { id: "u5", name: "Derek Lau", initials: "DL" },
    startDate: "2024-10-01",
    dueDate: "2024-11-05",
    fee: 850,
    feeType: "Monthly Retainer",
    status: "In Review",
    progress: 80,
    tasksTotal: 5,
    tasksCompleted: 4,
    engagementLetterSigned: true,
    invoiced: 850,
    paid: 850,
    outstanding: 0,
    tenantId: "tenant_001",
    createdAt: "2024-10-01",
    updatedAt: "2024-11-01",
  },
  {
    id: "eng_003",
    name: "Q3 Advisory Report",
    clientId: "c6",
    clientName: "Keller Family Trust",
    clientEntity: "Trust",
    type: "Advisory",
    taxYear: "FY2024",
    assignedTo: { id: "u1", name: "James Hartwell", initials: "JH" },
    startDate: "2024-10-01",
    dueDate: "2024-10-30",
    fee: 2500,
    feeType: "Fixed",
    status: "Awaiting Sign-off",
    progress: 95,
    tasksTotal: 4,
    tasksCompleted: 4,
    engagementLetterSigned: true,
    invoiced: 2500,
    paid: 0,
    outstanding: 2500,
    tenantId: "tenant_001",
    createdAt: "2024-10-01",
    updatedAt: "2024-10-28",
  },
  {
    id: "eng_004",
    name: "FY2024 Individual Tax Return",
    clientId: "c7",
    clientName: "Marco Silvano",
    clientEntity: "Individual",
    type: "Tax Prep (Individual)",
    taxYear: "FY2024",
    assignedTo: { id: "u5", name: "Derek Lau", initials: "DL" },
    startDate: "2024-11-01",
    dueDate: "2025-04-15",
    fee: 650,
    feeType: "Fixed",
    status: "Draft",
    progress: 10,
    tasksTotal: 5,
    tasksCompleted: 0,
    engagementLetterSigned: false,
    invoiced: 0,
    paid: 0,
    outstanding: 0,
    tenantId: "tenant_001",
    createdAt: "2024-11-01",
    updatedAt: "2024-11-15",
  },
  {
    id: "eng_005",
    name: "S-Corp Tax Return FY2024",
    clientId: "c8",
    clientName: "Chen Dental Practice",
    clientEntity: "S-Corp",
    type: "Tax Prep (Business)",
    taxYear: "FY2024",
    assignedTo: { id: "u2", name: "Priya Menon", initials: "PM" },
    startDate: "2024-10-15",
    dueDate: "2025-03-15",
    fee: 2800,
    feeType: "Fixed",
    status: "Active",
    progress: 35,
    tasksTotal: 6,
    tasksCompleted: 2,
    engagementLetterSigned: true,
    invoiced: 1400,
    paid: 1400,
    outstanding: 1400,
    tenantId: "tenant_001",
    createdAt: "2024-10-15",
    updatedAt: "2024-11-18",
  },
  {
    id: "eng_006",
    name: "Audit Engagement FY2023",
    clientId: "c2",
    clientName: "NovaTech Solutions",
    clientEntity: "C-Corp",
    type: "Audit",
    taxYear: "FY2023",
    assignedTo: { id: "u1", name: "James Hartwell", initials: "JH" },
    startDate: "2024-09-01",
    dueDate: "2024-12-01",
    fee: 12000,
    feeType: "Fixed",
    status: "In Review",
    progress: 70,
    tasksTotal: 10,
    tasksCompleted: 7,
    engagementLetterSigned: true,
    invoiced: 6000,
    paid: 6000,
    outstanding: 6000,
    tenantId: "tenant_001",
    createdAt: "2024-09-01",
    updatedAt: "2024-11-20",
  },
  {
    id: "eng_007",
    name: "Payroll Processing — Nov 2024",
    clientId: "c1",
    clientName: "Brightside Logistics LLC",
    clientEntity: "LLC",
    type: "Payroll",
    taxYear: "FY2024",
    assignedTo: { id: "u5", name: "Derek Lau", initials: "DL" },
    startDate: "2024-11-01",
    dueDate: "2024-11-29",
    fee: 400,
    feeType: "Monthly Retainer",
    status: "Active",
    progress: 0,
    tasksTotal: 3,
    tasksCompleted: 0,
    engagementLetterSigned: true,
    invoiced: 0,
    paid: 0,
    outstanding: 0,
    tenantId: "tenant_001",
    createdAt: "2024-11-01",
    updatedAt: "2024-11-01",
  },
  {
    id: "eng_008",
    name: "Wealth Management Review Q4",
    clientId: "c6",
    clientName: "Keller Family Trust",
    clientEntity: "Trust",
    type: "Wealth Management",
    taxYear: "FY2024",
    assignedTo: { id: "u1", name: "James Hartwell", initials: "JH" },
    startDate: "2024-10-01",
    dueDate: "2024-12-15",
    fee: 1800,
    feeType: "Fixed",
    status: "Active",
    progress: 20,
    tasksTotal: 5,
    tasksCompleted: 1,
    engagementLetterSigned: true,
    invoiced: 0,
    paid: 0,
    outstanding: 0,
    tenantId: "tenant_001",
    createdAt: "2024-10-01",
    updatedAt: "2024-11-10",
  },
];

export const MOCK_ENGAGEMENT_CLIENTS = [
  { id: "c1", name: "Brightside Logistics LLC" },
  { id: "c2", name: "NovaTech Solutions" },
  { id: "c6", name: "Keller Family Trust" },
  { id: "c7", name: "Marco Silvano" },
  { id: "c8", name: "Chen Dental Practice" },
];

export const MOCK_ENGAGEMENT_TEAM = [
  { id: "u1", name: "James Hartwell", initials: "JH" },
  { id: "u2", name: "Priya Menon", initials: "PM" },
  { id: "u5", name: "Derek Lau", initials: "DL" },
];

const TYPE_COLORS: Record<string, string> = {
  "Tax Prep (Individual)": "bg-indigo-100 text-indigo-800",
  "Tax Prep (Business)": "bg-indigo-100 text-indigo-800",
  Bookkeeping: "bg-blue-100 text-blue-800",
  Advisory: "bg-teal-100 text-teal-800",
  "Audit & Assurance": "bg-purple-100 text-purple-800",
  Audit: "bg-purple-100 text-purple-800",
  "Payroll Processing": "bg-orange-100 text-orange-800",
  Payroll: "bg-orange-100 text-orange-800",
  "Wealth Management": "bg-amber-100 text-amber-800",
  "Advisory / CFO Services": "bg-teal-100 text-teal-800",
};

export function getEngagementTypeStyle(type: string): string {
  return TYPE_COLORS[type] ?? "bg-[var(--color-muted)]/15 text-muted";
}
