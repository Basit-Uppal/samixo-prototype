/**
 * Fixed entity color coding for Family Office — used for badges, charts, row borders.
 */
export const ENTITY_COLORS: Record<string, { hex: string; bg: string; text: string }> = {
  "Hartwell Holdings Inc.": { hex: "#1D4ED8", bg: "bg-blue-100", text: "text-blue-800" },
  "Hartwell Family Trust": { hex: "#0D9488", bg: "bg-teal-100", text: "text-teal-800" },
  "RH Real Estate LP": { hex: "#7C3AED", bg: "bg-purple-100", text: "text-purple-800" },
  "RH US Holdings LLC": { hex: "#D97706", bg: "bg-amber-100", text: "text-amber-800" },
  "Hartwell Foundation": { hex: "#16A34A", bg: "bg-green-100", text: "text-green-800" },
  "Hartwell 2024 Trust": { hex: "#DB2777", bg: "bg-pink-100", text: "text-pink-800" },
  "RH Mexico Property LLC": { hex: "#4338CA", bg: "bg-indigo-100", text: "text-indigo-800" },
  "Personal / Lifestyle": { hex: "#6B7280", bg: "bg-gray-100", text: "text-gray-800" },
};

export function getEntityColor(entityName: string): { hex: string; bg: string; text: string } {
  return ENTITY_COLORS[entityName] ?? { hex: "#6B7280", bg: "bg-gray-100", text: "text-gray-800" };
}

export function getEntityBorderClass(entityName: string): string {
  const c = getEntityColor(entityName);
  const map: Record<string, string> = {
    "#1D4ED8": "border-l-blue-500",
    "#0D9488": "border-l-teal-500",
    "#7C3AED": "border-l-purple-500",
    "#D97706": "border-l-amber-500",
    "#16A34A": "border-l-green-500",
    "#DB2777": "border-l-pink-500",
    "#4338CA": "border-l-indigo-500",
    "#6B7280": "border-l-gray-500",
  };
  return map[c.hex] ?? "border-l-gray-400";
}
