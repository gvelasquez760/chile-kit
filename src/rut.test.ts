import { describe, expect, it } from "vitest";
import { formatRut, isValidRut, normalizeRut } from "./rut.js";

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
