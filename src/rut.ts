// Chilean RUT (Rol Único Tributario, the national tax and ID number) helpers.
// `normalizeRut` strips dots/dashes/spaces and uppercases the verifier digit,
// so stored and compared values are canonical; `formatRut` is for display and
// `formatRutInput` for a text field while the user types.

/** Group a digit string from the right in blocks of three: `"12345678"` → `"12.345.678"`. */
function groupBody(body: string): string {
  return body.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * Canonical form of a RUT for storage and comparison: digits plus an uppercase
 * verifier, no dots, dashes or spaces (`"12.345.678-k"` → `"12345678K"`).
 * Returns `null` for anything not shaped like a RUT (a body of 1 to 9 digits
 * that is not all zeros, plus a verifier 0-9 or K): `"hola"`, `"1"`, `"00-0"`.
 * It does not check the verifier digit; use {@link isValidRut} for that.
 */
export function normalizeRut(rut: string | null | undefined): string | null {
  if (!rut) return null;
  const cleaned = rut.replace(/[.\-\s]/g, "").toUpperCase();
  return /^\d{1,9}[0-9K]$/.test(cleaned) && /[1-9]/.test(cleaned.slice(0, -1)) ? cleaned : null;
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
  return `${groupBody(cleaned.slice(0, -1))}-${cleaned.slice(-1)}`;
}

/**
 * The verifier digit (dígito verificador) of a RUT body, modulo 11:
 * `rutCheckDigit("12.345.678")` → `"5"`, `rutCheckDigit(10000013)` → `"K"`.
 * Accepts dots and spaces. Returns `null` when the body is not 1 to 9 digits
 * or is all zeros.
 */
export function rutCheckDigit(body: string | number | null | undefined): string | null {
  if (body == null) return null;
  const digits =
    typeof body === "number"
      ? Number.isSafeInteger(body)
        ? String(body)
        : ""
      : body.replace(/[.\s]/g, "");
  if (!(/^\d{1,9}$/.test(digits) && /[1-9]/.test(digits))) return null;
  let sum = 0;
  let factor = 2;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    sum += Number(digits[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const remainder = 11 - (sum % 11);
  return remainder === 11 ? "0" : remainder === 10 ? "K" : String(remainder);
}

/** Options for {@link isValidRut}. */
export interface IsValidRutOptions {
  /**
   * Smallest accepted body. Default `1`. Natural persons have bodies from
   * about 1.000.000 up, so `{ minBody: 1_000_000 }` rejects a short typo
   * (`"1-9"`, `"12.345-6"`) that happens to pass modulo 11, which one in
   * eleven random inputs does.
   */
  readonly minBody?: number;
}

/**
 * Validates the verifier digit of a Chilean RUT using the modulo-11
 * algorithm (factors 2..7 cycling, 11 - sum%11 → "K" if 10, "0" if 11).
 *
 * Accepts dotted/dashed input; returns true for syntactically correct
 * RUTs only — does not check the SII registry.
 */
export function isValidRut(
  rut: string | null | undefined,
  options: IsValidRutOptions = {},
): boolean {
  const cleaned = normalizeRut(rut);
  if (!cleaned) return false;
  const body = cleaned.slice(0, -1);
  if (Number(body) < (options.minBody ?? 1)) return false;
  return rutCheckDigit(body) === cleaned.slice(-1);
}

/**
 * Format a RUT while it is being typed, for a controlled input's `onChange`:
 * keeps digits and a final K, adds dots and the dash as the value grows and
 * caps it at 9 body digits plus the verifier.
 *
 * ```ts
 * formatRutInput("1");          // "1"
 * formatRutInput("12");         // "1-2"
 * formatRutInput("123456785");  // "12.345.678-5"
 * formatRutInput("12.345.678-"); // "1.234.567-8" (deleting the verifier re-splits the digits)
 * ```
 *
 * The last character typed is always treated as the verifier, so the value
 * is only a candidate: check it with {@link isValidRut} on blur or submit.
 */
export function formatRutInput(value: string | null | undefined): string {
  if (!value) return "";
  const upper = value.toUpperCase();
  const digits = upper.replace(/\D/g, "");
  // A K counts only as the last character typed; anywhere else it is dropped.
  const cleaned = (/K[^0-9K]*$/.test(upper) ? `${digits}K` : digits).slice(0, 10);
  if (cleaned.length < 2) return cleaned;
  return `${groupBody(cleaned.slice(0, -1))}-${cleaned.slice(-1)}`;
}
