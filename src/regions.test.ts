import { describe, expect, it } from "vitest";
import {
  COMMUNES,
  findCommune,
  findRegion,
  getCommune,
  getCommunesByProvince,
  getCommunesByRegion,
  getProvince,
  getProvincesByRegion,
  getRegion,
  PROVINCES,
  REGIONS,
  searchCommunes,
} from "./regions.js";

describe("dataset", () => {
  it("has 16 regions, 56 provinces and 346 communes", () => {
    expect(REGIONS).toHaveLength(16);
    expect(PROVINCES).toHaveLength(56);
    expect(COMMUNES).toHaveLength(346);
  });

  it("lists regions north to south", () => {
    expect(REGIONS.map((r) => r.id)).toEqual([
      "AP",
      "TA",
      "AN",
      "AT",
      "CO",
      "VS",
      "RM",
      "LI",
      "ML",
      "NB",
      "BI",
      "AR",
      "LR",
      "LL",
      "AI",
      "MA",
    ]);
  });

  it("has the official commune count per region", () => {
    const counts = Object.fromEntries(
      REGIONS.map((r) => [r.id, getCommunesByRegion(r.code).length]),
    );
    expect(counts).toEqual({
      AP: 4,
      TA: 7,
      AN: 9,
      AT: 9,
      CO: 15,
      VS: 38,
      RM: 52,
      LI: 33,
      ML: 30,
      NB: 21,
      BI: 33,
      AR: 32,
      LR: 12,
      LL: 30,
      AI: 10,
      MA: 11,
    });
  });

  it("has unique, well-formed and consistent codes and slugs", () => {
    expect(new Set(COMMUNES.map((c) => c.code)).size).toBe(346);
    expect(new Set(COMMUNES.map((c) => c.id)).size).toBe(346);
    expect(new Set(REGIONS.map((r) => r.code)).size).toBe(16);
    for (const c of COMMUNES) {
      expect(c.code).toMatch(/^\d{5}$/);
      expect(c.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(c.code.startsWith(c.provinceCode)).toBe(true);
      expect(c.provinceCode.startsWith(c.regionCode)).toBe(true);
    }
    for (const p of PROVINCES) expect(p.code).toMatch(/^\d{3}$/);
    for (const r of REGIONS) {
      expect(r.code).toMatch(/^\d{2}$/);
      expect(r.iso).toBe(`CL-${r.id}`);
    }
  });

  it("uses the official spellings", () => {
    expect(getCommune("11101")?.name).toBe("Coyhaique");
    expect(getCommune("11201")?.name).toBe("Aysén");
    expect(getCommune("12202")?.name).toBe("Antártica");
    expect(getRegion(16)).toMatchObject({
      name: "Ñuble",
      abbreviation: "NUBLE",
      romanNumber: "XVI",
    });
    expect(getCommune("13120")).toEqual({
      id: "nunoa",
      code: "13120",
      name: "Ñuñoa",
      provinceCode: "131",
      regionCode: "13",
    });
  });

  it("builds slugs without accents or apostrophes", () => {
    expect(getCommune("15202")?.id).toBe("general-lagos");
    expect(getCommune("11302")?.id).toBe("ohiggins");
    expect(getCommune("16303")?.id).toBe("niquen");
  });
});

describe("getRegion", () => {
  it("accepts CUT codes, ids, ISO codes and legal abbreviations", () => {
    expect(getRegion("13")?.id).toBe("RM");
    expect(getRegion(13)?.id).toBe("RM");
    expect(getRegion(1)?.id).toBe("TA");
    expect(getRegion("01")?.id).toBe("TA");
    expect(getRegion("nb")?.code).toBe("16");
    expect(getRegion("CL-AI")?.code).toBe("11");
    expect(getRegion("AyP")?.code).toBe("15");
    expect(getRegion("NUBLE")?.code).toBe("16");
  });

  it("returns undefined for unknown keys", () => {
    expect(getRegion(17)).toBeUndefined();
    expect(getRegion("XX")).toBeUndefined();
    expect(getRegion(null)).toBeUndefined();
  });
});

describe("findRegion", () => {
  it("finds by name ignoring case, accents and a 'Región de' prefix", () => {
    expect(findRegion("biobio")?.code).toBe("08");
    expect(findRegion("Región del Biobío")?.code).toBe("08");
    expect(findRegion("Región de La Araucanía")?.code).toBe("09");
    expect(findRegion("araucania")?.code).toBe("09");
    expect(findRegion("Región de Los Ríos")?.code).toBe("14");
    expect(findRegion("REGIÓN DE ÑUBLE")?.code).toBe("16");
    expect(findRegion("Metropolitana")?.code).toBe("13");
    expect(findRegion("O'Higgins")?.code).toBe("06");
    expect(findRegion("Aisén")?.code).toBe("11");
  });

  it("returns undefined for unknown or empty names", () => {
    expect(findRegion("Patagonia")).toBeUndefined();
    expect(findRegion("")).toBeUndefined();
    expect(findRegion(null)).toBeUndefined();
  });
});

describe("getProvince / getProvincesByRegion", () => {
  it("looks up provinces by code", () => {
    expect(getProvince("131")?.name).toBe("Santiago");
    expect(getProvince(11)?.name).toBe("Iquique");
    expect(getProvince("999")).toBeUndefined();
    expect(getProvince(null)).toBeUndefined();
  });

  it("lists the provinces of a region", () => {
    expect(getProvincesByRegion("NB").map((p) => p.name)).toEqual([
      "Diguillín",
      "Itata",
      "Punilla",
    ]);
    expect(getProvincesByRegion("XX")).toEqual([]);
  });
});

describe("getCommune", () => {
  it("accepts codes as strings or numbers, with or without the leading zero", () => {
    expect(getCommune("01101")?.name).toBe("Iquique");
    expect(getCommune("1101")?.name).toBe("Iquique");
    expect(getCommune(1101)?.name).toBe("Iquique");
    expect(getCommune(13101)?.name).toBe("Santiago");
  });

  it("accepts slugs", () => {
    expect(getCommune("san-pedro-de-la-paz")?.code).toBe("08108");
    expect(getCommune("NUNOA")?.code).toBe("13120");
  });

  it("returns undefined for unknown keys", () => {
    expect(getCommune("99999")).toBeUndefined();
    expect(getCommune("narnia")).toBeUndefined();
    expect(getCommune(undefined)).toBeUndefined();
  });
});

describe("findCommune", () => {
  it("matches ignoring case, accents, spaces and punctuation", () => {
    expect(findCommune("nunoa")?.code).toBe("13120");
    expect(findCommune("ÑUÑOA")?.code).toBe("13120");
    expect(findCommune("  Concepcion ")?.code).toBe("08101");
    expect(findCommune("Til Til")?.code).toBe("13303");
    expect(findCommune("ohiggins")?.code).toBe("11302");
  });

  it("matches common alternative spellings", () => {
    expect(findCommune("La Calera")?.code).toBe("05502");
    expect(findCommune("Llay-Llay")?.code).toBe("05703");
    expect(findCommune("Coihaique")?.code).toBe("11101");
    expect(findCommune("Paihuano")?.code).toBe("04105");
    expect(findCommune("Treguaco")?.code).toBe("16207");
  });

  it("returns undefined for no match", () => {
    expect(findCommune("Gotham")).toBeUndefined();
    expect(findCommune("")).toBeUndefined();
    expect(findCommune(null)).toBeUndefined();
  });
});

describe("searchCommunes", () => {
  it("is accent- and case-insensitive", () => {
    expect(searchCommunes("conce").map((c) => c.name)).toEqual(["Concepción"]);
    expect(searchCommunes("ÑUÑ").map((c) => c.name)).toEqual(["Ñuñoa"]);
  });

  it("ranks prefix matches before inner matches, then alphabetically", () => {
    const names = searchCommunes("los an").map((c) => c.name);
    expect(names[0]).toBe("Los Andes");
    expect(names).toContain("Los Ángeles");
    const inner = searchCommunes("pedro").map((c) => c.name);
    expect(inner[0]).toBe("Pedro Aguirre Cerda");
    expect(inner.slice(1)).toEqual(["San Pedro", "San Pedro de Atacama", "San Pedro de la Paz"]);
  });

  it("searches alternative spellings", () => {
    expect(searchCommunes("calera").map((c) => c.code)).toEqual(["05502", "13403"]);
  });

  it("filters by region and limits results", () => {
    const rm = searchCommunes("san", { region: "RM" });
    expect(rm.every((c) => c.regionCode === "13")).toBe(true);
    expect(rm.length).toBeGreaterThan(3);
    expect(searchCommunes("san", { limit: 2 })).toHaveLength(2);
    expect(searchCommunes("san", { limit: -1 })).toEqual([]);
    expect(searchCommunes("san", { region: "nowhere" })).toEqual([]);
  });

  it("returns nothing for an empty query", () => {
    expect(searchCommunes("")).toEqual([]);
    expect(searchCommunes("  -- ")).toEqual([]);
    expect(searchCommunes(null)).toEqual([]);
  });
});

describe("getCommunesByRegion / getCommunesByProvince", () => {
  it("accepts any region key", () => {
    const byId = getCommunesByRegion("RM");
    expect(getCommunesByRegion(13)).toEqual(byId);
    expect(getCommunesByRegion("CL-RM")).toEqual(byId);
    expect(getCommunesByRegion("rm")).toEqual(byId);
    expect(getCommunesByRegion(null)).toEqual([]);
  });

  it("lists the communes of a province in CUT order", () => {
    expect(getCommunesByProvince("152").map((c) => c.name)).toEqual(["Putre", "General Lagos"]);
    expect(getCommunesByProvince(null)).toEqual([]);
  });
});
