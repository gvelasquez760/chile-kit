// Date and time display pinned to Chile's time zone (America/Santiago).
//
// Two traps this module avoids:
// 1. Servers usually run in UTC. `date.getDate()` / `toLocaleDateString()`
//    without a time zone render the server's day, so an order placed at
//    22:00 in Santiago shows as "tomorrow", and the browser (in Chile)
//    renders a different string: a React hydration mismatch.
// 2. Locale text from `Intl` (month abbreviations, spacing, "a. m.") differs
//    between ICU versions in Node, Chrome and Safari: another mismatch.
//
// So `Intl` is used ONLY to convert an instant into Santiago's numeric
// calendar fields (stable across runtimes, DST included); every string is
// then assembled here from fixed es-CL tables. Same bytes on server and client.

/** IANA time zone of continental Chile. */
export const CHILE_TIME_ZONE = "America/Santiago";

/** Calendar fields of an instant, as seen in Chile. */
export interface ChileDateParts {
  readonly year: number;
  /** 1–12. */
  readonly month: number;
  /** 1–31. */
  readonly day: number;
  /** 0–23. */
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
  /** 0 = Sunday … 6 = Saturday. */
  readonly weekday: number;
}

/**
 * Anything that identifies an instant: a `Date`, epoch milliseconds or an ISO
 * string. A date-only string (`"2026-12-04"`, what `<input type="date">` and
 * {@link toChileISODate} give) is a Chilean calendar date: midnight in Santiago,
 * not midnight UTC, so it never shifts to the previous day.
 */
export type DateInput = Date | number | string;

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const MONTHS_SHORT = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sept",
  "oct",
  "nov",
  "dic",
];
const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
/** en-US short weekdays, each three letters, Sunday first. */
const WEEKDAY_KEYS = "SunMonTueWedThuFriSat";

let formatter: Intl.DateTimeFormat | undefined;

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Midnight in Santiago of a calendar date. Chile is UTC-3 or UTC-4, so midnight
 * is 03:00 or 04:00 UTC; on the September day when DST skips midnight, the day
 * starts at 01:00 (05:00 UTC is the last candidate). An impossible date such as
 * "2026-02-31" matches no candidate and gives `undefined`.
 */
function chileMidnight(year: number, month: number, day: number): Date | undefined {
  for (const utcHour of [3, 4, 5]) {
    const date = new Date(Date.UTC(year, month - 1, day, utcHour));
    const p = partsOf(date);
    if (p.year === year && p.month === month && p.day === day) return date;
  }
  return undefined;
}

function toDate(input: DateInput | null | undefined): Date | undefined {
  if (input == null || input === "") return undefined;
  const dateOnly = typeof input === "string" ? DATE_ONLY.exec(input) : null;
  if (dateOnly) return chileMidnight(Number(dateOnly[1]), Number(dateOnly[2]), Number(dateOnly[3]));
  const date = input instanceof Date ? input : new Date(input);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/**
 * Calendar fields of `input` in Chile. Returns `undefined` for nullish or
 * invalid input.
 *
 * `getChileDateParts("2026-12-04T02:30:00Z")` → `{ year: 2026, month: 12, day: 3, hour: 23, … }`
 */
export function getChileDateParts(input: DateInput | null | undefined): ChileDateParts | undefined {
  const date = toDate(input);
  return date ? partsOf(date) : undefined;
}

function partsOf(date: Date): ChileDateParts {
  formatter ??= new Intl.DateTimeFormat("en-US", {
    timeZone: CHILE_TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    weekday: "short",
  });
  const parts: Record<string, string> = {};
  for (const { type, value } of formatter.formatToParts(date)) parts[type] = value;
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: WEEKDAY_KEYS.indexOf(String(parts.weekday)) / 3,
  };
}

const pad = (n: number, width = 2) => String(n).padStart(width, "0");

/** Style for {@link formatChileDate}. */
export type ChileDateStyle = "short" | "medium" | "long" | "full";

/**
 * Format the calendar date in Chile.
 *
 * | style      | output                                |
 * |------------|---------------------------------------|
 * | `"short"`  | `"04-12-2026"` (default)              |
 * | `"medium"` | `"4 dic 2026"`                        |
 * | `"long"`   | `"4 de diciembre de 2026"`            |
 * | `"full"`   | `"viernes, 4 de diciembre de 2026"`   |
 *
 * Nullish or invalid input returns `""`.
 */
export function formatChileDate(
  input: DateInput | null | undefined,
  style: ChileDateStyle = "short",
): string {
  const p = getChileDateParts(input);
  if (!p) return "";
  const monthIndex = p.month - 1;
  switch (style) {
    case "short":
      return `${pad(p.day)}-${pad(p.month)}-${p.year}`;
    case "medium":
      return `${p.day} ${MONTHS_SHORT[monthIndex]} ${p.year}`;
    case "long":
      return `${p.day} de ${MONTHS[monthIndex]} de ${p.year}`;
    case "full":
      return `${WEEKDAYS[p.weekday]}, ${p.day} de ${MONTHS[monthIndex]} de ${p.year}`;
  }
}

/**
 * Format the time of day in Chile, 24-hour clock: `"14:05"`, or
 * `"14:05:09"` with `seconds: true`. Nullish or invalid input returns `""`.
 */
export function formatChileTime(
  input: DateInput | null | undefined,
  options: { seconds?: boolean } = {},
): string {
  const p = getChileDateParts(input);
  if (!p) return "";
  const time = `${pad(p.hour)}:${pad(p.minute)}`;
  return options.seconds ? `${time}:${pad(p.second)}` : time;
}

/**
 * Date and time in Chile: `"04-12-2026 14:05"`; with `"long"`:
 * `"4 de diciembre de 2026, 14:05"`. Nullish or invalid input returns `""`.
 */
export function formatChileDateTime(
  input: DateInput | null | undefined,
  style: ChileDateStyle = "short",
): string {
  const date = formatChileDate(input, style);
  if (!date) return "";
  const separator = style === "short" ? " " : ", ";
  return `${date}${separator}${formatChileTime(input)}`;
}

/**
 * The Chilean calendar date as ISO `"YYYY-MM-DD"`, for storage, URLs,
 * `<input type="date">` and day comparisons. Nullish or invalid input returns `""`.
 */
export function toChileISODate(input: DateInput | null | undefined): string {
  const p = getChileDateParts(input);
  return p ? `${p.year}-${pad(p.month)}-${pad(p.day)}` : "";
}

/** Today's date in Chile, `"YYYY-MM-DD"`, wherever the code runs. */
export function chileToday(now: DateInput = Date.now()): string {
  return toChileISODate(now);
}
