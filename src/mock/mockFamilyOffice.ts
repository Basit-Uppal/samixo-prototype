/**
 * Mock family office context for FAMILY_OFFICE_OWNER role.
 * Family: The Hartwell Family | Office: Hartwell Family Office
 */

export interface FamilyProfile {
  id: string;
  name: string;
  officeName: string;
  principalName: string;
  currency: string;
  reportingCurrency: string;
  fiscalYearEnd: string;
  jurisdiction: string;
  established: string;
  totalNetWorth: number;
  lastUpdated: string;
}

export const familyProfile: FamilyProfile = {
  id: "family_001",
  name: "The Hartwell Family",
  officeName: "Hartwell Family Office",
  principalName: "Robert Hartwell",
  currency: "CAD",
  reportingCurrency: "CAD",
  fiscalYearEnd: "December 31",
  jurisdiction: "Ontario, Canada",
  established: "2008",
  totalNetWorth: 47_500_000,
  lastUpdated: "2026-03-01T08:00:00",
};
