// Chilean RUT (Rol Único Tributario, the national tax and ID number) helpers.
// `normalizeRut` strips dots/dashes/spaces and uppercases the verifier digit,
// so stored and compared values are canonical; `formatRut` is for display.

/**
 * Canonical form of a RUT for storage and comparison: digits plus an uppercase
 * verifier, no dots, dashes or spaces (`"12.345.678-k"` → `"12345678K"`).
 * Returns `null` for anything not shaped like a RUT (1 to 9 digits and a
 * verifier 0-9 or K): `"hola"`, `"1"`. It does not check the verifier
 * digit; use {@link isValidRut} for that.
 */
export function normalizeRut(rut: string | null | undefined): string | null {
  if (!rut) return null;
  const cleaned = rut.replace(/[.\-\s]/g, "").toUpperCase();
  return /^\d{1,9}[0-9K]$/.test(cleaned) ? cleaned : null;
}

/**
 * Format a Chilean RUT as `XX.XXX.XXX-X`. Accepts input with or without
 * dots/dashes. Returns the original input unchanged when it is not shaped
 * like a RUT (see {@link normalizeRut}).
 *
 * Example: "123456785" → "12.345.678-5"
 */
export function formatRut(rut: string | null | undefined): string {
  const cleaned = normalizeRut(rut);
  if (!cleaned) return rut ?? "";
  const body = cleaned.slice(0, -1);
  const verifier = cleaned.slice(-1);
  // Group the body from right to left in 3-digit blocks
  const grouped = body.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${grouped}-${verifier}`;
}

/**
 * Validates the verifier digit of a Chilean RUT using the modulo-11
 * algorithm (factors 2..7 cycling, 11 - sum%11 → "K" if 10, "0" if 11).
 *
 * Accepts dotted/dashed input; returns true for syntactically correct
 * RUTs only — does not check the SII registry.
 */
export function isValidRut(rut: string | null | undefined): boolean {
  const cleaned = normalizeRut(rut);
  if (!cleaned) return false;
  const body = cleaned.slice(0, -1);
  const verifier = cleaned.slice(-1);
  // Real RUT bodies are 1..999.999.999: reject all-zero bodies ("00-0" passes modulo 11).
  if (Number(body) === 0) return false;

  let sum = 0;
  let factor = 2;
  for (let i = body.length - 1; i >= 0; i -= 1) {
    sum += Number(body[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const remainder = 11 - (sum % 11);
  const expected = remainder === 11 ? "0" : remainder === 10 ? "K" : String(remainder);
  return expected === verifier;
}
