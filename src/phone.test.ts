import { describe, expect, it } from "vitest";
import { formatChileanPhone, isValidChileanMobile, normalizeChileanPhone } from "./phone.js";

describe("normalizeChileanPhone", () => {
  it("normalizes national 9-digit input (with and without spaces)", () => {
    expect(normalizeChileanPhone("912345678")).toBe("+56912345678");
    expect(normalizeChileanPhone("9 1234 5678")).toBe("+56912345678");
  });

  it("normalizes country-code input without a plus", () => {
    expect(normalizeChileanPhone("56912345678")).toBe("+56912345678");
    expect(normalizeChileanPhone("56 9 1234 5678")).toBe("+56912345678");
  });

  it("normalizes full international input", () => {
    expect(normalizeChileanPhone("+56 9 1234 5678")).toBe("+56912345678");
    expect(normalizeChileanPhone("+56912345678")).toBe("+56912345678");
  });

  it("survives punctuation noise", () => {
    expect(normalizeChileanPhone("(+56) 9-1234-5678")).toBe("+56912345678");
  });

  it("rejects non-mobile and malformed input", () => {
    expect(normalizeChileanPhone("221234567")).toBeNull(); // Santiago landline
    expect(normalizeChileanPhone("812345678")).toBeNull(); // 9 digits, wrong prefix
    expect(normalizeChileanPhone("5691234567")).toBeNull(); // 10 digits
    expect(normalizeChileanPhone("569123456789")).toBeNull(); // 12 digits
    expect(normalizeChileanPhone("hola")).toBeNull();
    expect(normalizeChileanPhone("")).toBeNull();
    expect(normalizeChileanPhone(null)).toBeNull();
    expect(normalizeChileanPhone(undefined)).toBeNull();
  });
});

describe("formatChileanPhone", () => {
  it('formats country-code input: "56912345678" → "+56 9 1234 5678"', () => {
    expect(formatChileanPhone("56912345678")).toBe("+56 9 1234 5678");
    expect(formatChileanPhone("")).toBe("");
  });

  it("formats national and international shapes identically", () => {
    expect(formatChileanPhone("912345678")).toBe("+56 9 1234 5678");
    expect(formatChileanPhone("+56 9 1234 5678")).toBe("+56 9 1234 5678");
  });

  it("returns unparseable input unchanged (safe fallback)", () => {
    expect(formatChileanPhone("221234567")).toBe("221234567");
    expect(formatChileanPhone("not a phone")).toBe("not a phone");
  });

  it("returns empty string for nullish input", () => {
    expect(formatChileanPhone(null)).toBe("");
    expect(formatChileanPhone(undefined)).toBe("");
  });
});

describe("isValidChileanMobile", () => {
  it("accepts valid mobiles in any accepted shape", () => {
    expect(isValidChileanMobile("912345678")).toBe(true);
    expect(isValidChileanMobile("+56 9 1234 5678")).toBe(true);
    expect(isValidChileanMobile("56912345678")).toBe(true);
  });

  it("rejects landlines, malformed numbers and nullish input", () => {
    expect(isValidChileanMobile("221234567")).toBe(false);
    expect(isValidChileanMobile("12345678")).toBe(false);
    expect(isValidChileanMobile("")).toBe(false);
    expect(isValidChileanMobile(null)).toBe(false);
  });
});
