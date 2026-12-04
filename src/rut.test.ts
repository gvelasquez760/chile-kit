import { describe, expect, it } from "vitest";
import { formatRut, formatRutInput, isValidRut, normalizeRut, rutCheckDigit } from "./rut.js";

describe("normalizeRut", () => {
  it("strips dots, dashes and spaces, uppercases K", () => {
    expect(normalizeRut("12.345.678-5")).toBe("123456785");
    expect(normalizeRut(" 10.000.013-k ")).toBe("10000013K");
  });

  it("returns null for empty input", () => {
    expect(normalizeRut("")).toBeNull();
    expect(normalizeRut(null)).toBeNull();
    expect(normalizeRut(undefined)).toBeNull();
    expect(normalizeRut(" .- ")).toBeNull();
  });
});

describe("formatRut", () => {
  it("formats a bare RUT with dots and dash", () => {
    expect(formatRut("123456785")).toBe("12.345.678-5");
    expect(formatRut("10000013K")).toBe("10.000.013-K");
  });

  it("is idempotent on already-formatted input", () => {
    expect(formatRut("12.345.678-5")).toBe("12.345.678-5");
  });

  it("returns the input when unparseable", () => {
    expect(formatRut("7")).toBe("7");
    expect(formatRut("")).toBe("");
    expect(formatRut(null)).toBe("");
  });
});

describe("isValidRut", () => {
  it("accepts RUTs with a correct modulo-11 verifier", () => {
    // 11.111.111-1 is the canonical mod-11 test RUT
    expect(isValidRut("11.111.111-1")).toBe(true);
    expect(isValidRut("111111111")).toBe(true);
  });

  it("accepts K verifiers (10 → K)", () => {
    expect(isValidRut("10.000.013-K")).toBe(true);
    expect(isValidRut("10000013k")).toBe(true);
    expect(isValidRut("10000013-0")).toBe(false);
  });

  it("accepts 0 verifiers (11 → 0)", () => {
    expect(isValidRut("10.000.004-0")).toBe(true);
  });

  it("rejects wrong verifiers and malformed bodies", () => {
    expect(isValidRut("11.111.111-2")).toBe(false);
    expect(isValidRut("ABC-1")).toBe(false);
    expect(isValidRut("12345678-X")).toBe(false);
    expect(isValidRut("1")).toBe(false);
    expect(isValidRut(null)).toBe(false);
  });

  it("rejects all-zero bodies even though they pass modulo-11", () => {
    expect(isValidRut("00-0")).toBe(false);
    expect(isValidRut("0.000.000-0")).toBe(false);
  });

  it("rejects bodies longer than 9 digits (no real RUT is that long)", () => {
    // 1111111111 (10 ones) has mod-11 verifier 3 — mod-11 alone would accept it
    expect(isValidRut("1111111111-3")).toBe(false);
    // 9-digit bodies are still fine: 111.111.111 → verifier 8
    expect(isValidRut("111111111-8")).toBe(true);
  });
});

describe("rutCheckDigit", () => {
  it("computes the modulo-11 verifier, with 10 as K and 11 as 0", () => {
    expect(rutCheckDigit("12345678")).toBe("5");
    expect(rutCheckDigit("12.345.678")).toBe("5");
    expect(rutCheckDigit(" 10.000.013 ")).toBe("K");
    expect(rutCheckDigit(10000013)).toBe("K");
    expect(rutCheckDigit("6")).toBe("K");
    expect(rutCheckDigit("1000013")).toBe("0");
  });

  it("returns null for anything that is not a 1-9 digit body", () => {
    for (const body of [null, undefined, "", "0", "000", "abc", "12-3", "1234567890", -5, 1.5]) {
      expect(rutCheckDigit(body)).toBeNull();
    }
  });

  it("agrees with isValidRut", () => {
    for (const body of ["1", "76086428", "999999999"]) {
      expect(isValidRut(`${body}-${rutCheckDigit(body)}`)).toBe(true);
    }
  });
});

describe("isValidRut minBody", () => {
  it("rejects bodies below the minimum, keeps the default at 1", () => {
    expect(isValidRut("6-K")).toBe(true);
    expect(isValidRut("6-K", { minBody: 1_000_000 })).toBe(false);
    expect(isValidRut("12.345.678-5", { minBody: 1_000_000 })).toBe(true);
    expect(isValidRut("1.000.000-0", { minBody: 1_000_000 })).toBe(
      rutCheckDigit("1000000") === "0",
    );
  });
});

describe("formatRutInput", () => {
  it("formats progressively as the user types", () => {
    const typed = "123456785";
    const steps = [...typed].map((_, i) => formatRutInput(typed.slice(0, i + 1)));
    expect(steps).toEqual([
      "1",
      "1-2",
      "12-3",
      "123-4",
      "1.234-5",
      "12.345-6",
      "123.456-7",
      "1.234.567-8",
      "12.345.678-5",
    ]);
  });

  it("re-formats what the user already typed or pasted", () => {
    expect(formatRutInput("12.345.678-5")).toBe("12.345.678-5");
    expect(formatRutInput(" 12 345 678 k")).toBe("12.345.678-K");
    expect(formatRutInput("12.345.678-")).toBe("1.234.567-8"); // verifier deleted
    expect(formatRutInput("1.234.567-")).toBe("123.456-7");
  });

  it("keeps a K only as the last character", () => {
    expect(formatRutInput("1k")).toBe("1-K");
    expect(formatRutInput("k")).toBe("K");
    expect(formatRutInput("1K2")).toBe("1-2");
    expect(formatRutInput("abc")).toBe("");
  });

  it("caps the value at 9 body digits plus the verifier", () => {
    expect(formatRutInput("12345678901")).toBe("123.456.789-0");
    expect(formatRutInput("1234567890K")).toBe("123.456.789-0");
    expect(formatRutInput("123456789K")).toBe("123.456.789-K");
  });

  it("returns an empty string for empty input", () => {
    expect(formatRutInput("")).toBe("");
    expect(formatRutInput(null)).toBe("");
    expect(formatRutInput(undefined)).toBe("");
  });
});
