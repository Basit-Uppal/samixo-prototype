/**
 * Income type colour system — apply consistently everywhere income types appear
 * (income ledger, wealth statement, charts, tooltips).
 */
export const INCOME_TYPE_COLORS: Record<string, string> = {
  eligible_dividend: "#0D9488",   // teal
  non_eligible_dividend: "#14B8A6", // light teal
  interest: "#16A34A",           // green
  capital_gain: "#D97706",       // amber
  employment_salary: "#1D4ED8",  // blue
  employment_bonus: "#2563EB",   // lighter blue
  trust_distribution: "#7C3AED", // purple
  trust_capital_gain: "#A855F7",  // light purple
  trust_dividend: "#6D28D9",     // deep purple
  partnership_allocation: "#DC2626", // red
  other_income: "#6B7280",       // gray
  rental_income: "#6B7280",       // gray (fallback)
};

export function getIncomeTypeColor(incomeType: string): string {
  return INCOME_TYPE_COLORS[incomeType] ?? INCOME_TYPE_COLORS.other_income ?? "#6B7280";
}

export function getIncomeTypeLabel(incomeType: string): string {
  const labels: Record<string, string> = {
    eligible_dividend: "Eligible Div.",
    non_eligible_dividend: "Non-Elig. Div.",
    interest: "Interest",
    capital_gain: "Capital Gain",
    employment_salary: "Employment",
    employment_bonus: "Bonus",
    trust_distribution: "Trust Dist.",
    trust_capital_gain: "Trust CG",
    trust_dividend: "Trust Div.",
    partnership_allocation: "Partnership",
    other_income: "Other",
    rental_income: "Rental",
  };
  return labels[incomeType] ?? incomeType;
}
