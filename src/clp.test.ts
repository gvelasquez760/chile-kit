import { describe, expect, it } from "vitest";
import { fmtClp, fmtNumber, formatCLP, formatNumber } from "./clp.js";

describe("formatCLP", () => {
  it("formats with es-CL dots and the $ symbol, zero decimals", () => {
    expect(formatCLP(1234567)).toBe("$1.234.567");
    expect(formatCLP(9990)).toBe("$9.990");
    expect(formatCLP(0)).toBe("$0");
  });

  it("rounds fractional amounts (CLP has no cents)", () => {
    expect(formatCLP(1999.6)).toBe("$2.000");
  });

  it("handles negative amounts", () => {
    expect(formatCLP(-5000)).toBe("$-5.000");
  });
});

describe("formatNumber", () => {
  it("formats with es-CL thousands separators", () => {
    expect(formatNumber(1234567)).toBe("1.234.567");
    expect(formatNumber(0)).toBe("0");
  });

  it("keeps decimals with a comma separator", () => {
    expect(formatNumber(1234.5)).toBe("1.234,5");
  });

  it("caps at 3 decimals rounding away from zero (Intl default)", () => {
    expect(formatNumber(1234.5678)).toBe("1.234,568");
    expect(formatNumber(0.5)).toBe("0,5");
  });

  it("handles negatives and sub-thousand values", () => {
    expect(formatNumber(-1234.5)).toBe("-1.234,5");
    expect(formatNumber(999)).toBe("999");
  });
});

// The implementation is deliberately Intl-free (hydration safety), but its
// output contract IS Node's full-icu es-CL rendering. This differential suite
// pins that parity on the runtime executing the tests.
describe("parity with Intl es-CL on this runtime", () => {
  const clp = new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  });
  const num = new Intl.NumberFormat("es-CL");

  it.each([[1234567], [9990], [999], [0], [1999.6], [-5000], [123456789012]])(
    "formatCLP(%s) matches Intl",
    (v) => {
      expect(formatCLP(v)).toBe(clp.format(v));
    },
  );

  it.each([[1234567], [0], [1234.5], [1234.5678], [-1234.5], [999], [0.25]])(
    "formatNumber(%s) matches Intl",
    (v) => {
      expect(formatNumber(v)).toBe(num.format(v));
    },
  );
});

describe("fmtClp (nullish-safe)", () => {
  it("formats numbers like formatCLP", () => {
    expect(fmtClp(1234567)).toBe("$1.234.567");
  });

  it("returns the em dash for nullish values", () => {
    expect(fmtClp(null)).toBe("—");
    expect(fmtClp(undefined)).toBe("—");
  });

  it("still formats zero (zero is not nullish)", () => {
    expect(fmtClp(0)).toBe("$0");
  });

  it("returns the em dash for non-finite values (never '$NaN')", () => {
    expect(fmtClp(Number.NaN)).toBe("—");
    expect(fmtClp(Number.POSITIVE_INFINITY)).toBe("—");
    expect(fmtClp(Number.NEGATIVE_INFINITY)).toBe("—");
  });
});

describe("fmtNumber (nullish-safe)", () => {
  it("formats numbers like formatNumber", () => {
    expect(fmtNumber(1234567)).toBe("1.234.567");
  });

  it("returns the em dash for nullish values", () => {
    expect(fmtNumber(null)).toBe("—");
    expect(fmtNumber(undefined)).toBe("—");
  });

  it("returns the em dash for non-finite values", () => {
    expect(fmtNumber(Number.NaN)).toBe("—");
    expect(fmtNumber(Number.POSITIVE_INFINITY)).toBe("—");
  });
});
