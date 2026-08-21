/**
 * Family Office currency formatting: IBM Plex Mono, CAD/USD labels, negatives in red with parens.
 * Tables: full number (no abbreviation). Stat cards only: optional "M" suffix for ≥1M.
 */
export type CurrencyCode = "CAD" | "USD";

export function formatCurrency(
  value: number,
  options: {
    currency?: CurrencyCode;
    abbreviate?: boolean; // true = use M for millions in stat cards
    showCurrencyCode?: boolean; // "CAD $1,234" vs "$1,234"
  } = {}
): string {
  const { currency = "CAD", abbreviate = false, showCurrencyCode = true } = options;
  const prefix = showCurrencyCode ? `${currency} ` : "";
  const sign = value < 0;
  const abs = Math.abs(value);
  let numStr: string;
  if (abbreviate && abs >= 1_000_000) {
    const m = abs / 1_000_000;
    numStr = m % 1 === 0 ? `${m}M` : `${m.toFixed(1)}M`;
  } else {
    numStr = abs.toLocaleString("en-CA", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }
  const formatted = sign ? `(${numStr})` : numStr;
  return `${prefix}${formatted}`;
}

/** For display in tables: always full number, font-mono applied by caller */
export function formatCurrencyTable(value: number, currency: CurrencyCode = "CAD"): string {
  return formatCurrency(value, { currency, abbreviate: false, showCurrencyCode: true });
}

/** For stat cards: allow M suffix when ≥1M */
export function formatCurrencyStat(value: number, currency: CurrencyCode = "CAD"): string {
  return formatCurrency(value, { currency, abbreviate: value >= 1_000_000 || value <= -1_000_000, showCurrencyCode: true });
}
