// WhatsApp deep-link builder. wa.me wants the E.164 number WITHOUT the
// leading "+", and the prefilled message URL-encoded in `?text=`.

import { normalizeChileanPhone } from "./phone.js";

/**
 * Digits `wa.me` expects. Chilean mobiles normalize through
 * {@link normalizeChileanPhone}; fallbacks for everything else:
 * - already-international `56…` digit strings pass through,
 * - 8-digit legacy mobiles (stored without the leading 9) get `569` prepended,
 * - any other digit string passes through untouched (non-Chilean numbers).
 */
function waDigits(phone: string): string | null {
  const normalized = normalizeChileanPhone(phone);
  if (normalized) return normalized.slice(1);
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 0) return null;
  if (digits.startsWith("56")) return digits;
  if (digits.length === 8) return `569${digits}`; // legacy mobile, no leading 9
  return digits;
}

/**
 * Build a WhatsApp chat link: `https://wa.me/56912345678?text=Hola%20Ana`.
 *
 * `text` is the optional prefilled message (URL-encoded for you). Returns
 * `null` when the phone contains no digits at all — render no button rather
 * than a broken link.
 */
export function buildWaLink(phone: string | null | undefined, text?: string): string | null {
  if (!phone) return null;
  const digits = waDigits(phone);
  if (!digits) return null;
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
