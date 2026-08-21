/**
 * Mock entity data for Entity Registry and tree hierarchy.
 * Frontend-only: deep clone before putting in state.
 */

export type EntityType =
  | "Holdco"
  | "Trust"
  | "LP"
  | "LLC"
  | "Foundation"
  | "Personal";

export interface MockEntity {
  id: string;
  name: string;
  shortName: string;
  type: EntityType;
  subType: string;
  jurisdiction: string;
  incorporationDate: string;
  taxResidency: string;
  currency: string;
  ownershipStructure: string;
  netAssets: number;
  cashBalance: number;
  ytdReturn: number | null;
  openItems: number;
  status: string;
  fiscalYearEnd: string;
  registrationNumber: string;
  bankAccounts: number;
  custodians: string[];
  children: string[];
  parentId: string | null;
  accountant: string;
  notes: string;
}

export const MOCK_ENTITIES_REGISTRY: MockEntity[] = [
  {
    id: "ent_001",
    name: "Hartwell Holdings Inc.",
    shortName: "Holdings",
    type: "Holdco",
    subType: "Private Corporation",
    jurisdiction: "Ontario, Canada",
    incorporationDate: "2008-03-15",
    taxResidency: "Canada",
    currency: "CAD",
    ownershipStructure: "100% Robert Hartwell",
    netAssets: 22_100_000,
    cashBalance: 1_200_000,
    ytdReturn: 5.8,
    openItems: 2,
    status: "Active",
    fiscalYearEnd: "Dec 31",
    registrationNumber: "ON-2008-4821",
    bankAccounts: 3,
    custodians: ["RBC Dominion Securities", "TD Wealth"],
    children: ["ent_003", "ent_004", "ent_005"],
    parentId: null,
    accountant: "Priya Menon",
    notes: "Primary operating holdco. Owns LP units and US LLC.",
  },
  {
    id: "ent_002",
    name: "Hartwell Family Trust",
    shortName: "Family Trust",
    type: "Trust",
    subType: "Family Trust",
    jurisdiction: "Ontario, Canada",
    incorporationDate: "2010-06-01",
    taxResidency: "Canada",
    currency: "CAD",
    ownershipStructure: "Robert Hartwell (settlor)",
    netAssets: 14_200_000,
    cashBalance: 890_000,
    ytdReturn: 6.4,
    openItems: 1,
    status: "Active",
    fiscalYearEnd: "Dec 31",
    registrationNumber: "ON-TR-2010-1122",
    bankAccounts: 2,
    custodians: ["RBC Dominion Securities"],
    children: ["ent_006"],
    parentId: null,
    accountant: "Priya Menon",
    notes: "Main family trust. Holds public securities and real estate.",
  },
  {
    id: "ent_003",
    name: "RH Real Estate LP",
    shortName: "RE LP",
    type: "LP",
    subType: "Limited Partnership",
    jurisdiction: "Ontario, Canada",
    incorporationDate: "2015-02-20",
    taxResidency: "Canada",
    currency: "CAD",
    ownershipStructure: "Hartwell Holdings Inc. (GP), Hartwell Family Trust (LP)",
    netAssets: 7_500_000,
    cashBalance: 220_000,
    ytdReturn: 8.1,
    openItems: 3,
    status: "Active",
    fiscalYearEnd: "Dec 31",
    registrationNumber: "ON-LP-2015-3344",
    bankAccounts: 2,
    custodians: [],
    children: ["ent_007"],
    parentId: "ent_001",
    accountant: "Priya Menon",
    notes: "Real estate holdings. Mexican property in subsidiary.",
  },
  {
    id: "ent_004",
    name: "RH US Holdings LLC",
    shortName: "US LLC",
    type: "LLC",
    subType: "Delaware LLC",
    jurisdiction: "Delaware, USA",
    incorporationDate: "2016-08-10",
    taxResidency: "USA",
    currency: "USD",
    ownershipStructure: "Hartwell Holdings Inc. 100%",
    netAssets: 3_100_000,
    cashBalance: 180_000,
    ytdReturn: 4.2,
    openItems: 0,
    status: "Active",
    fiscalYearEnd: "Dec 31",
    registrationNumber: "DE-5678901",
    bankAccounts: 1,
    custodians: [],
    children: [],
    parentId: "ent_001",
    accountant: "Priya Menon",
    notes: "US investment vehicle.",
  },
  {
    id: "ent_005",
    name: "Hartwell Foundation",
    shortName: "Foundation",
    type: "Foundation",
    subType: "Charitable Foundation",
    jurisdiction: "Federal, Canada",
    incorporationDate: "2012-11-05",
    taxResidency: "Canada",
    currency: "CAD",
    ownershipStructure: "Hartwell Family (donors)",
    netAssets: 2_100_000,
    cashBalance: 340_000,
    ytdReturn: 3.9,
    openItems: 1,
    status: "Active",
    fiscalYearEnd: "Dec 31",
    registrationNumber: "BN-123456789",
    bankAccounts: 1,
    custodians: [],
    children: [],
    parentId: "ent_001",
    accountant: "Priya Menon",
    notes: "Charitable giving. Endowment portfolio.",
  },
  {
    id: "ent_006",
    name: "Hartwell 2024 Trust",
    shortName: "2024 Trust",
    type: "Trust",
    subType: "Testamentary Trust",
    jurisdiction: "Ontario, Canada",
    incorporationDate: "2024-01-15",
    taxResidency: "Canada",
    currency: "CAD",
    ownershipStructure: "Hartwell Family Trust (beneficiary)",
    netAssets: 1_800_000,
    cashBalance: 95_000,
    ytdReturn: 5.1,
    openItems: 0,
    status: "Active",
    fiscalYearEnd: "Dec 31",
    registrationNumber: "ON-TR-2024-0099",
    bankAccounts: 1,
    custodians: [],
    children: [],
    parentId: "ent_002",
    accountant: "Priya Menon",
    notes: "Estate planning vehicle.",
  },
  {
    id: "ent_007",
    name: "RH Mexico Property LLC",
    shortName: "Mexico LLC",
    type: "LLC",
    subType: "Mexican LLC",
    jurisdiction: "Mexico",
    incorporationDate: "2019-04-22",
    taxResidency: "Mexico",
    currency: "MXN",
    ownershipStructure: "RH Real Estate LP 100%",
    netAssets: 1_200_000,
    cashBalance: 42_000,
    ytdReturn: null,
    openItems: 1,
    status: "Active",
    fiscalYearEnd: "Dec 31",
    registrationNumber: "MX-RE-2019-4455",
    bankAccounts: 1,
    custodians: [],
    children: [],
    parentId: "ent_003",
    accountant: "Priya Menon",
    notes: "Vacation property holding.",
  },
  {
    id: "ent_008",
    name: "Personal / Lifestyle",
    shortName: "Personal",
    type: "Personal",
    subType: "Individual",
    jurisdiction: "—",
    incorporationDate: "—",
    taxResidency: "Canada",
    currency: "CAD",
    ownershipStructure: "Robert Hartwell",
    netAssets: 1_600_000,
    cashBalance: 210_000,
    ytdReturn: null,
    openItems: 5,
    status: "Active",
    fiscalYearEnd: "Dec 31",
    registrationNumber: "—",
    bankAccounts: 2,
    custodians: [],
    children: [],
    parentId: null,
    accountant: "Priya Menon",
    notes: "Personal accounts, art, lifestyle.",
  },
];

/** Tree root: virtual "Robert Hartwell" with top-level entities as children */
export const TREE_ROOT_ID = "root";

export interface TreeNode {
  id: string;
  name: string;
  type: string;
  entity?: MockEntity;
  children: TreeNode[];
  ownershipPercent?: number;
}

/** Build hierarchy for tree view: Robert Hartwell → ent_001, ent_002, ent_008 (top-level only). Children filled recursively. */
export function buildEntityTree(entities: MockEntity[]): TreeNode {
  const map = new Map<string, MockEntity>();
  entities.forEach((e) => map.set(e.id, e));

  function nodeFor(id: string, ownershipPercent?: number): TreeNode | null {
    if (id === TREE_ROOT_ID) {
      const topLevel = entities.filter((e) => !e.parentId);
      return {
        id: TREE_ROOT_ID,
        name: "Robert Hartwell (Personal)",
        type: "Personal",
        children: topLevel
          .map((e) => nodeFor(e.id))
          .filter((n): n is TreeNode => n !== null),
      };
    }
    const entity = map.get(id);
    if (!entity) return null;
    const children = entity.children
      .map((cid) => nodeFor(cid))
      .filter((n): n is TreeNode => n !== null);
    return {
      id: entity.id,
      name: entity.name,
      type: entity.type,
      entity,
      ownershipPercent,
      children,
    };
  }

  return nodeFor(TREE_ROOT_ID)!;
}
