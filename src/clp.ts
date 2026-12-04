// Chilean peso + es-CL number formatting.
//
// DELIBERATELY NOT Intl-backed. `Intl.NumberFormat` output depends on the
// runtime's ICU tables (Safari, for one, spaces the "$" differently), and any
// server/browser disagreement becomes a React hydration mismatch the moment a
// client component formats server-supplied amounts. These implementations
// emit the exact byte sequences Node's full-icu produces for es-CL, on every
// runtime.

/** Insert es-CL thousands separators: "1234567" → "1.234.567". */
function group(intDigits: string): string {
  return intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** es-CL decimal string: dot-grouped integer part, comma decimal separator,
 *  up to `maxFrac` decimals (ties round away from zero, like Intl's default
 *  halfExpand), trailing zeros trimmed (Intl's minimumFractionDigits: 0). */
function esClNumber(value: number, maxFrac: number): string {
  const [int = "0", frac = ""] = Math.abs(value).toFixed(maxFrac).split(".");
  const trimmedFrac = frac.replace(/0+$/, "");
  // A negative value that rounds to zero prints "0", not "-0".
  const sign = value < 0 && /[1-9]/.test(int + trimmedFrac) ? "-" : "";
  return sign + group(int) + (trimmedFrac ? `,${trimmedFrac}` : "");
}

/**
 * Format an amount as Chilean pesos: `1234567` → `"$1.234.567"`.
 * es-CL currency style, zero decimals (CLP has no cents in practice).
 * Negative amounts keep the es-CL symbol-first order: `-5000` → `"$-5.000"`.
 */
export function formatCLP(amount: number): string {
  const rounded = Math.round(Math.abs(amount));
  // A negative amount that rounds to zero prints "$0", not "$-0".
  const sign = amount < 0 && rounded !== 0 ? "-" : "";
  // toFixed switches to exponent notation from 1e21 on; BigInt keeps every digit.
  const digits =
    Number.isFinite(rounded) && rounded >= 1e21 ? BigInt(rounded).toString() : rounded.toFixed(0);
  return `$${sign}${group(digits)}`;
}

/** Format a number with es-CL separators: `1234567` → `"1.234.567"`,
 *  `1234.5` → `"1.234,5"` (up to 3 decimals, Intl's default). */
export function formatNumber(n: number): string {
  return esClNumber(n, 3);
}

/**
 * Nullish-safe CLP formatter for display tables and dashboards:
 * `null`/`undefined` → `"—"`.
 * Non-finite numbers (NaN from a broken aggregation, ±Infinity) also render
 * `"—"` — a dashboard cell must never show "$NaN".
 */
export function fmtClp(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return formatCLP(value);
}

/** Nullish-safe es-CL number formatter: `null`/`undefined`/non-finite → `"—"`. */
export function fmtNumber(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return formatNumber(value);
}
