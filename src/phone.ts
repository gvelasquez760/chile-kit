// Chilean mobile phone helpers: one canonical E.164 form for storage and one
// display form.
//
// Chilean mobiles are +56 9 XXXX XXXX: country code 56, mobile prefix 9,
// then 8 subscriber digits — 11 digits total after the "+".

/**
 * Normalize a Chilean mobile number to E.164: `"+569XXXXXXXX"`.
 *
 * Accepts every common shape:
 * - `"9 1234 5678"` / `"912345678"` (national, 9 digits with leading 9)
 * - `"56912345678"` / `"56 9 1234 5678"` (with country code, no `+`)
 * - `"+56 9 1234 5678"` / `"+56912345678"` (full international)
 *
 * Returns `null` when the input can't be a Chilean mobile (wrong length,
 * wrong prefix, no digits, nullish).
 */
export function normalizeChileanPhone(input: string | null | undefined): string | null {
  if (!input) return null;
  const digits = input.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("569")) return `+${digits}`;
  if (digits.length === 9 && digits.startsWith("9")) return `+56${digits}`;
  return null;
}

/**
 * Format a Chilean mobile for display: `"+56 9 1234 5678"`.
 *
 * Unparseable input is returned as-is so a config typo degrades to "shows the raw value"
 * instead of an empty string; nullish input returns `""`.
 */
export function formatChileanPhone(input: string | null | undefined): string {
  const normalized = normalizeChileanPhone(input);
  if (!normalized) return input ?? "";
  const digits = normalized.slice(1); // "56912345678"
  return `+56 9 ${digits.slice(3, 7)} ${digits.slice(7)}`;
}

/** True when the input normalizes to a Chilean mobile (`+569XXXXXXXX`). */
export function isValidChileanMobile(input: string | null | undefined): boolean {
  return normalizeChileanPhone(input) !== null;
}
