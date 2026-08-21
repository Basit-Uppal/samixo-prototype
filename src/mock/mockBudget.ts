/**
 * Mock budget vs actual data for /family/budget.
 */

export interface BudgetSubCategory {
  name: string;
  annual: number;
  ytdActual: number;
}

export interface BudgetCategory {
  id: string;
  category: string;
  subCategories: BudgetSubCategory[];
}

export interface BudgetData {
  year: number;
  categories: BudgetCategory[];
  totalAnnualBudget: number;
  totalYTDActual: number;
}

export const MOCK_BUDGET: BudgetData = {
  year: 2026,
  categories: [
    {
      id: "b_001",
      category: "Housing & Properties",
      subCategories: [
        { name: "Property Management Fees", annual: 96_000, ytdActual: 24_200 },
        { name: "Property Taxes", annual: 84_000, ytdActual: 0 },
        { name: "Maintenance & Repairs", annual: 120_000, ytdActual: 18_400 },
        { name: "Utilities", annual: 48_000, ytdActual: 12_100 },
      ],
    },
    {
      id: "b_002",
      category: "Household Staff",
      subCategories: [
        { name: "Salaries & Wages", annual: 620_000, ytdActual: 158_000 },
        { name: "Benefits & CPP/EI", annual: 74_000, ytdActual: 18_400 },
      ],
    },
    {
      id: "b_003",
      category: "Travel & Entertainment",
      subCategories: [
        { name: "Private Air (Charter)", annual: 280_000, ytdActual: 42_000 },
        { name: "Hotels & Accommodation", annual: 120_000, ytdActual: 8_400 },
        { name: "Dining & Entertainment", annual: 96_000, ytdActual: 28_200 },
      ],
    },
    {
      id: "b_004",
      category: "Charitable & Philanthropy",
      subCategories: [
        { name: "Foundation Grants", annual: 200_000, ytdActual: 0 },
        { name: "Direct Donations", annual: 80_000, ytdActual: 25_000 },
      ],
    },
    {
      id: "b_005",
      category: "Professional Fees",
      subCategories: [
        { name: "Legal", annual: 120_000, ytdActual: 18_000 },
        { name: "Accounting & Tax", annual: 180_000, ytdActual: 45_000 },
        { name: "Investment Advisory", annual: 240_000, ytdActual: 60_000 },
      ],
    },
    {
      id: "b_006",
      category: "Personal & Lifestyle",
      subCategories: [
        { name: "Clothing & Personal", annual: 84_000, ytdActual: 14_200 },
        { name: "Health & Wellness", annual: 60_000, ytdActual: 12_400 },
        { name: "Education (family)", annual: 120_000, ytdActual: 42_000 },
      ],
    },
  ],
  totalAnnualBudget: 2_622_000,
  totalYTDActual: 545_900,
};

/** YTD months for line chart: Jan, Feb, Mar (projected) */
export const MOCK_MONTHLY_SPEND = [
  { month: "Jan", budget: 218_500, actual: 198_200 },
  { month: "Feb", budget: 218_500, actual: 347_700 },
  { month: "Mar", budget: 218_500, actual: null },
];

/** Category totals for bar chart */
export function getBudgetCategoryChartData(budget: BudgetData): { category: string; budget: number; actual: number }[] {
  return budget.categories.map((cat) => {
    const annual = cat.subCategories.reduce((s, sub) => s + sub.annual, 0);
    const actual = cat.subCategories.reduce((s, sub) => s + sub.ytdActual, 0);
    const ytdBudget = (annual / 12) * 2;
    return { category: cat.category, budget: Math.round(ytdBudget / 1000), actual: Math.round(actual / 1000) };
  });
}
