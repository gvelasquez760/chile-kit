// Regression tests for the bugs found by the independent end-to-end test of 1.0.0.
import { describe, expect, it } from "vitest";
import { ACCOUNT_TYPES, BANKS, findBank, getBank } from "./banks.js";
import { fmtClp, formatCLP, formatNumber } from "./clp.js";
import { formatChileDate, formatChileDateTime, getChileDateParts, toChileISODate } from "./date.js";
import { titleCaseName } from "./name.js";
import { COMMUNES, getRegion, PROVINCES, REGIONS } from "./regions.js";
import { formatRut, isValidRut, normalizeRut } from "./rut.js";

describe("rut: input that is not a RUT", () => {
  it("normalizeRut returns null instead of uppercased garbage", () => {
    expect(normalizeRut("hola")).toBeNull();
    expect(normalizeRut("abc-k")).toBeNull();
    expect(normalizeRut("1")).toBeNull();
    expect(normalizeRut("1234567890-1")).toBeNull(); // body longer than 9 digits
    expect(normalizeRut("12.345.678-X")).toBeNull();
  });

  it("keeps RUT-shaped input, valid or not (isValidRut checks the verifier)", () => {
    expect(normalizeRut("00-0")).toBeNull(); // a body of zeros is not a RUT
    expect(isValidRut("00-0")).toBe(false);
    expect(normalizeRut("12.345.678-4")).toBe("123456784");
    expect(isValidRut("12.345.678-4")).toBe(false);
  });

  it("formatRut returns non-RUT input unchanged", () => {
    expect(formatRut("hola")).toBe("hola");
    expect(formatRut("abc-k")).toBe("abc-k");
  });
});

describe("clp: zero and huge amounts", () => {
  it("never prints a negative zero", () => {
    expect(formatCLP(-0.4)).toBe("$0");
    expect(formatCLP(-0)).toBe("$0");
    expect(fmtClp(-0.4)).toBe("$0");
    expect(formatNumber(-0.0001)).toBe("0");
    expect(formatCLP(-0.6)).toBe("$-1");
    expect(formatNumber(-0.5)).toBe("-0,5");
  });

  it("formats amounts from 1e21 up without exponent notation", () => {
    expect(formatCLP(1e21)).toBe("$1.000.000.000.000.000.000.000");
    expect(formatCLP(-2e21)).toBe("$-2.000.000.000.000.000.000.000");
  });
});

describe("name: nullish input", () => {
  it("returns an empty string like the other display formatters", () => {
    expect(titleCaseName(null)).toBe("");
    expect(titleCaseName(undefined)).toBe("");
  });
});

describe("date: date-only strings are Chilean calendar dates", () => {
  it("does not shift YYYY-MM-DD to the previous day", () => {
    expect(formatChileDate("2026-12-04")).toBe("04-12-2026"); // summer, UTC-3
    expect(formatChileDate("2026-07-01", "long")).toBe("1 de julio de 2026"); // winter, UTC-4
    expect(formatChileDateTime("2026-12-04")).toBe("04-12-2026 00:00");
    expect(getChileDateParts("2026-07-01")).toMatchObject({ day: 1, hour: 0, minute: 0 });
  });

  it("round-trips toChileISODate", () => {
    const instant = "2026-12-05T02:30:00Z"; // 23:30 on Dec 4 in Santiago
    const iso = toChileISODate(instant);
    expect(iso).toBe("2026-12-04");
    expect(toChileISODate(iso)).toBe(iso);
    expect(formatChileDate(iso)).toBe(formatChileDate(instant));
  });

  it("starts the day at 01:00 when DST skips midnight", () => {
    // Chile moves to summer time on the first Sunday of September 2026: 24:00 becomes 01:00.
    expect(formatChileDateTime("2026-09-06")).toBe("06-09-2026 01:00");
    // ...and back to winter time on the first Sunday of April 2026: 24:00 becomes 23:00.
    expect(formatChileDateTime("2026-04-05")).toBe("05-04-2026 00:00");
  });

  it("rejects impossible calendar dates", () => {
    expect(formatChileDate("2026-02-31")).toBe("");
    expect(toChileISODate("2026-13-01")).toBe("");
  });
});

describe("regions: roman numerals and frozen data", () => {
  it("finds a region by roman numeral", () => {
    expect(getRegion("XVI")?.name).toBe("Ñuble");
    expect(getRegion("xiii")?.id).toBe("RM");
  });

  it("cannot be changed by one importer for everyone else", () => {
    for (const data of [REGIONS, PROVINCES, COMMUNES]) {
      expect(Object.isFrozen(data)).toBe(true);
      expect(Object.isFrozen(data[0])).toBe(true);
    }
    expect(() => {
      (REGIONS[0] as { name: string }).name = "x";
    }).toThrow(TypeError);
  });
});

describe("banks: merged banks, names without Banco, frozen data", () => {
  it("maps Banco Security (049, merged into BICE in 2025) to Banco BICE", () => {
    expect(getBank("049")?.code).toBe("028");
    expect(getBank(49)?.shortName).toBe("BICE");
    expect(findBank("Banco Security")?.code).toBe("028");
    expect(findBank("Security")?.code).toBe("028");
  });

  it("finds banks by their short name without Banco", () => {
    expect(findBank("Falabella")?.code).toBe("051");
    expect(findBank("Ripley")?.code).toBe("053");
    expect(findBank("Consorcio")?.code).toBe("055");
    expect(findBank("Internacional")?.code).toBe("009");
    expect(findBank("Itaú Corpbanca")?.code).toBe("039");
    expect(findBank("corpbanca")?.code).toBe("039");
    expect(findBank("Banco")).toBeUndefined();
  });

  it("cannot be changed by one importer for everyone else", () => {
    expect(Object.isFrozen(BANKS)).toBe(true);
    expect(Object.isFrozen(BANKS[0])).toBe(true);
    expect(Object.isFrozen(BANKS[0]?.brands)).toBe(true);
    expect(Object.isFrozen(ACCOUNT_TYPES)).toBe(true);
    expect(Object.isFrozen(ACCOUNT_TYPES[0])).toBe(true);
  });
});
