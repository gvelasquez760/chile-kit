// Typed lookups over Chile's regions, provinces and communes (CUT codes).
// The dataset lives in ./regions-data.ts; see its header for the source.

import { REGION_DATA } from "./regions-data.js";

/** A region (región). */
export interface Region {
  /** ISO 3166-2:CL suffix, e.g. `"RM"`, `"NB"`. Stable, short, URL-safe. */
  readonly id: string;
  /** Official CUT region code, two digits: `"13"`, `"01"`. */
  readonly code: string;
  /** ISO 3166-2 code: `"CL-RM"`. */
  readonly iso: string;
  /** Common name, e.g. `"Metropolitana de Santiago"`, `"Ñuble"`. */
  readonly name: string;
  /** Legal abbreviation set by Decreto 1115 (2018): `"RM"`, `"NUBLE"`, `"AyP"`. */
  readonly abbreviation: string;
  /**
   * Historical roman numeral (`"XVI"`, `"RM"`). Secondary: by law (Ley 21.074)
   * regions are identified by name, not number.
   */
  readonly romanNumber: string;
}

/** A province (provincia). */
export interface Province {
  /** Official CUT province code, three digits: `"131"`. */
  readonly code: string;
  readonly name: string;
  readonly regionCode: string;
}

/** A commune (comuna), the unit used in Chilean addresses. */
export interface Commune {
  /** Kebab-case slug without accents: `"nunoa"`, `"general-lagos"`. */
  readonly id: string;
  /** Official CUT commune code, five digits: `"13120"`. */
  readonly code: string;
  /** Official name: `"Ñuñoa"`. */
  readonly name: string;
  readonly provinceCode: string;
  readonly regionCode: string;
}

/** Fold a string for comparison: no accents, lowercase, letters and digits only. */
function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** `"O'Higgins"` → `"ohiggins"`, `"General Lagos"` → `"general-lagos"`. */
function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Widespread alternative spellings, keyed by CUT code, so a lookup by the
 * name people actually type still finds the official record.
 */
const ALIASES: Readonly<Record<string, readonly string[]>> = {
  "04105": ["Paihuano"],
  "05502": ["La Calera"],
  "05703": ["Llay-Llay", "Llay Llay"],
  "06204": ["Marchigüe"],
  "11101": ["Coihaique"],
  "11201": ["Aisén", "Puerto Aysén"],
  "12201": ["Navarino", "Cabo de Hornos (Ex Navarino)"],
  "12401": ["Puerto Natales"],
  "16207": ["Treguaco"],
};

/** All 16 regions, north to south. */
export const REGIONS: readonly Region[] = Object.freeze(
  REGION_DATA.map(({ code, id, name, abbreviation, romanNumber }) =>
    Object.freeze({ id, code, iso: `CL-${id}`, name, abbreviation, romanNumber }),
  ),
);

/** All 56 provinces, grouped by region (north to south). */
export const PROVINCES: readonly Province[] = Object.freeze(
  REGION_DATA.flatMap((region) =>
    region.provinces.map(({ code, name }) =>
      Object.freeze({ code, name, regionCode: region.code }),
    ),
  ),
);

/** All 346 communes, grouped by region and province, in CUT order. */
export const COMMUNES: readonly Commune[] = Object.freeze(
  REGION_DATA.flatMap((region) =>
    region.provinces.flatMap((province) =>
      province.communes.map(([code, name]) =>
        Object.freeze({
          id: slugify(name),
          code,
          name,
          provinceCode: province.code,
          regionCode: region.code,
        }),
      ),
    ),
  ),
);

const regionByKey = new Map<string, Region>();
for (const r of REGIONS) {
  for (const key of [r.code, r.id, r.iso, r.abbreviation, r.romanNumber]) {
    regionByKey.set(key.toUpperCase(), r);
  }
}
// The Metropolitan region is written "RM", but older texts number it XIII.
regionByKey.set("XIII", regionByKey.get("RM") as Region);
/** Short names people use for regions with long official names. */
const REGION_ALIASES: Readonly<Record<string, readonly string[]>> = {
  "06": ["O'Higgins", "Libertador Bernardo O'Higgins"],
  "09": ["Araucanía"],
  "11": ["Aysén", "Aisén"],
  "12": ["Magallanes"],
  "13": ["Metropolitana", "Santiago"],
};
const regionByName = new Map<string, Region>();
for (const r of REGIONS) {
  for (const name of [r.name, ...(REGION_ALIASES[r.code] ?? [])]) regionByName.set(fold(name), r);
}
const provinceByCode = new Map(PROVINCES.map((p) => [p.code, p]));
const communeByKey = new Map<string, Commune>();
const communeByName = new Map<string, Commune>();
for (const c of COMMUNES) {
  communeByKey.set(c.code, c);
  communeByKey.set(c.id, c);
  for (const name of [c.name, ...(ALIASES[c.code] ?? [])]) communeByName.set(fold(name), c);
}

/** Left-pad a numeric code: `13` → `"13"`, `1101` → `"01101"`. */
function padCode(code: string | number, length: number): string {
  return String(code).trim().padStart(length, "0");
}

/**
 * Look up a region by CUT code (`"13"`, `13`, `"01"`, `1`), id (`"RM"`),
 * ISO code (`"CL-RM"`), legal abbreviation (`"NUBLE"`) or roman numeral
 * (`"XVI"`). Case-insensitive.
 */
export function getRegion(key: string | number | null | undefined): Region | undefined {
  if (key == null) return undefined;
  const raw = String(key).trim().toUpperCase();
  return regionByKey.get(/^\d{1,2}$/.test(raw) ? padCode(raw, 2) : raw);
}

/**
 * Find a region by name, ignoring case, accents, punctuation and a leading
 * "Región de/del": `"biobio"`, `"Región de Ñuble"`, `"metropolitana de santiago"`.
 */
export function findRegion(name: string | null | undefined): Region | undefined {
  if (!name) return undefined;
  const key = fold(name).replace(/^region/, "");
  for (const candidate of [key, key.replace(/^del/, ""), key.replace(/^de/, "")]) {
    const region = regionByName.get(candidate);
    if (region) return region;
  }
  return undefined;
}

/** Look up a province by CUT code: `"131"` or `131`. */
export function getProvince(code: string | number | null | undefined): Province | undefined {
  if (code == null) return undefined;
  return provinceByCode.get(padCode(code, 3));
}

/** Look up a commune by CUT code (`"13120"`, `13120`, `"01101"`, `1101`) or slug (`"nunoa"`). */
export function getCommune(key: string | number | null | undefined): Commune | undefined {
  if (key == null) return undefined;
  const raw = String(key).trim().toLowerCase();
  return communeByKey.get(/^\d{4,5}$/.test(raw) ? padCode(raw, 5) : raw);
}

/**
 * Find a commune by exact name, ignoring case, accents, spaces and
 * punctuation (`"nunoa"`, `"ÑUÑOA"`, `"Til Til"`), plus common alternative
 * spellings (`"La Calera"`, `"Coihaique"`).
 */
export function findCommune(name: string | null | undefined): Commune | undefined {
  if (!name) return undefined;
  return communeByName.get(fold(name));
}

/** Options for {@link searchCommunes}. */
export interface SearchCommunesOptions {
  /** Restrict results to one region (any key {@link getRegion} accepts). */
  readonly region?: string | number;
  /** Maximum number of results. Default: no limit. */
  readonly limit?: number;
}

/** 0 = some name starts with `needle`, 1 = contains it, undefined = no match. */
function matchRank(commune: Commune, needle: string): number | undefined {
  let rank: number | undefined;
  for (const name of [commune.name, ...(ALIASES[commune.code] ?? [])]) {
    const at = fold(name).indexOf(needle);
    if (at === 0) return 0;
    if (at > 0) rank = 1;
  }
  return rank;
}

/**
 * Search communes whose name (or alternative spelling) contains `query`,
 * accent- and case-insensitive. Prefix matches rank first, then
 * alphabetical order. Built for autocomplete inputs.
 *
 * `searchCommunes("conce")` → `[Concepción]`;
 * `searchCommunes("san", { region: "RM" })` → San Bernardo, San Joaquín, …
 */
export function searchCommunes(
  query: string | null | undefined,
  options: SearchCommunesOptions = {},
): Commune[] {
  const needle = fold(query ?? "");
  if (!needle) return [];
  const pool = options.region === undefined ? COMMUNES : getCommunesByRegion(options.region);
  const ranked: { commune: Commune; rank: number }[] = [];
  for (const commune of pool) {
    const rank = matchRank(commune, needle);
    if (rank !== undefined) ranked.push({ commune, rank });
  }
  ranked.sort((x, y) => x.rank - y.rank || x.commune.name.localeCompare(y.commune.name, "es"));
  const result = ranked.map((r) => r.commune);
  return options.limit === undefined ? result : result.slice(0, Math.max(0, options.limit));
}

/** Communes of a region (any key {@link getRegion} accepts), in CUT order. */
export function getCommunesByRegion(region: string | number | null | undefined): Commune[] {
  const code = getRegion(region)?.code;
  return code ? COMMUNES.filter((c) => c.regionCode === code) : [];
}

/** Communes of a province (CUT code), in CUT order. */
export function getCommunesByProvince(province: string | number | null | undefined): Commune[] {
  const code = getProvince(province)?.code;
  return code ? COMMUNES.filter((c) => c.provinceCode === code) : [];
}

/** Provinces of a region (any key {@link getRegion} accepts), in CUT order. */
export function getProvincesByRegion(region: string | number | null | undefined): Province[] {
  const code = getRegion(region)?.code;
  return code ? PROVINCES.filter((p) => p.regionCode === code) : [];
}
