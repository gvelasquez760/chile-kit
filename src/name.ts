// Person-name display formatting for es-CL data sources.
//
// Chilean registries (and self-service signup forms) deliver names in every
// casing imaginable — "MARÍA JOSÉ GONZÁLEZ MUÑOZ", "ana pérez soto",
// "Bárbara  López " — while a product wants one canonical, human shape:
// "María José González Muñoz". This module owns that rule so every screen
// renders and STORES names the same way.

/**
 * Connective particles that stay lowercase inside a Spanish/Portuguese name
 * ("María de los Ángeles", "Juan de la Cruz", "Pedro dos Santos") — unless
 * the particle is the first word, where sentence position wins ("De la Cruz").
 */
const LOWERCASE_PARTICLES = new Set([
  "de",
  "del",
  "la",
  "las",
  "los",
  "y",
  "e",
  "da",
  "das",
  "do",
  "dos",
  "van",
  "von",
  "der",
  "di",
]);

/** Capitalize one word: first letter upper, rest lower (locale es). */
function capWord(word: string): string {
  if (word.length === 0) return word;
  // Apostrophe & hyphen compounds keep per-segment capitalization:
  // "o'higgins" → "O'Higgins", "maría-josé" → "María-José".
  for (const sep of ["'", "-"]) {
    if (word.includes(sep)) {
      return word
        .split(sep)
        .map((seg) => capWord(seg))
        .join(sep);
    }
  }
  // Uppercase the first LETTER, not blindly index 0 — "(tito)" must
  // become "(Tito)", not stay all-lower behind the parenthesis.
  const m = /\p{L}/u.exec(word);
  if (!m) return word;
  const i = m.index;
  return (
    word.slice(0, i) +
    word.charAt(i).toLocaleUpperCase("es-CL") +
    word.slice(i + 1).toLocaleLowerCase("es-CL")
  );
}

/**
 * Normalize a person name for display AND canonical storage:
 * collapsed whitespace, title case with lowercase Spanish particles.
 *
 * - `"MARÍA JOSÉ GONZÁLEZ MUÑOZ"` → `"María José González Muñoz"`
 * - `"maría de los ángeles pérez"` → `"María de los Ángeles Pérez"`
 * - `"o'higgins  riquelme"` → `"O'Higgins Riquelme"`
 *
 * Deliberate casing is preserved: when the input already MIXES cases, words
 * that carry their own shape stay untouched — inner caps ("MacKenna") and
 * all-caps acronyms next to cased words ("ABC Estética") survive; only the
 * all-lowercase words get lifted ("Ana pérez soto" → "Ana Pérez Soto"). A uniformly-cased input (ALL CAPS or all lower) is
 * shapeless registry casing and normalizes fully.
 *
 * Non-name garbage passes through shape-preserved (numbers, symbols keep
 * their position); `null`, `undefined`, empty and whitespace input return `""`.
 */
export function titleCaseName(raw: string | null | undefined): string {
  if (!raw) return "";
  const words = raw.trim().split(/\s+/u).filter(Boolean);
  const letters = raw.replace(/\P{L}/gu, "");
  const uniform =
    letters === letters.toLocaleLowerCase("es-CL") ||
    letters === letters.toLocaleUpperCase("es-CL");
  return words
    .map((word, i) => {
      const lower = word.toLocaleLowerCase("es-CL");
      if (i > 0 && LOWERCASE_PARTICLES.has(lower)) return lower;
      if (uniform) return capWord(lower);
      // Mixed-case input: lift only shapeless (all-lowercase) words; anything
      // with deliberate caps — "MacKenna", "ABC", "Bárbara" — keeps its shape.
      return word === lower ? capWord(lower) : word;
    })
    .join(" ");
}
