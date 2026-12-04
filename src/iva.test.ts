import { describe, expect, it } from "vitest";
import {
  grossFromNet,
  IVA_RATE,
  invoiceTotals,
  ivaFromGross,
  ivaFromNet,
  lineAmount,
  netFromGross,
  roundClp,
  splitGross,
} from "./iva.js";

describe("roundClp", () => {
  it("rounds half up to whole pesos", () => {
    expect(roundClp(199.5)).toBe(200);
    expect(roundClp(199.49)).toBe(199);
    expect(roundClp(0)).toBe(0);
  });

  it("rounds negatives half away from zero, without -0", () => {
    expect(roundClp(-199.5)).toBe(-200);
    expect(roundClp(-0.4)).toBe(0);
    expect(Object.is(roundClp(-0.4), 0)).toBe(true);
  });

  it("ignores binary floating-point noise", () => {
    expect(1.005 * 1000).toBe(1004.9999999999999);
    expect(roundClp(1.005 * 1000)).toBe(1005);
    expect(roundClp(0.1 * 3 * 5)).toBe(2); // 1.5000000000000002
  });

  it("rejects non-finite amounts", () => {
    expect(() => roundClp(Number.NaN)).toThrow(RangeError);
    expect(() => roundClp(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe("net → gross", () => {
  it("uses 19% by default", () => {
    expect(IVA_RATE).toBe(0.19);
    expect(ivaFromNet(10_000)).toBe(1_900);
    expect(grossFromNet(10_000)).toBe(11_900);
  });

  it("rounds IVA exactly, half up", () => {
    expect(ivaFromNet(1_050)).toBe(200); // 199.5
    expect(ivaFromNet(1_049)).toBe(199); // 199.31
    expect(ivaFromNet(1)).toBe(0); // 0.19
    expect(ivaFromNet(3)).toBe(1); // 0.57
  });

  it("rounds a fractional net first", () => {
    expect(ivaFromNet(1_049.6)).toBe(200);
    expect(grossFromNet(1_049.6)).toBe(1_250);
  });

  it("handles negative amounts (credit notes)", () => {
    expect(ivaFromNet(-1_050)).toBe(-200);
    expect(grossFromNet(-10_000)).toBe(-11_900);
  });

  it("accepts another rate", () => {
    expect(ivaFromNet(10_000, 0.1)).toBe(1_000);
    expect(ivaFromNet(10_000, 0)).toBe(0);
  });

  it("rejects invalid rates", () => {
    expect(() => ivaFromNet(100, 1)).toThrow(RangeError);
    expect(() => ivaFromNet(100, -0.1)).toThrow(RangeError);
    expect(() => ivaFromNet(100, Number.NaN)).toThrow(RangeError);
  });
});

describe("gross → net", () => {
  it("extracts net and IVA so they add up to the gross", () => {
    expect(netFromGross(11_900)).toBe(10_000);
    expect(ivaFromGross(11_900)).toBe(1_900);
    for (const gross of [1, 99, 990, 1_190, 9_990, 12_345, 999_999, 1_234_567_890]) {
      expect(netFromGross(gross) + ivaFromGross(gross)).toBe(gross);
    }
  });

  it("rounds the net to the nearest peso", () => {
    expect(netFromGross(9_990)).toBe(8_395); // 8394.96
    expect(netFromGross(100)).toBe(84); // 84.03
  });

  it("splits a gross price", () => {
    expect(splitGross(9_990)).toEqual({ net: 8_395, iva: 1_595, gross: 9_990 });
    expect(splitGross(9_990.4)).toEqual({ net: 8_395, iva: 1_595, gross: 9_990 });
    expect(splitGross(1_000, 0.1)).toEqual({ net: 909, iva: 91, gross: 1_000 });
  });

  it("handles negative amounts", () => {
    expect(splitGross(-11_900)).toEqual({ net: -10_000, iva: -1_900, gross: -11_900 });
  });
});

describe("invoice lines", () => {
  it("multiplies, subtracts the discount and rounds each line", () => {
    expect(lineAmount({ unitPrice: 1_990, quantity: 3 })).toBe(5_970);
    expect(lineAmount({ unitPrice: 1_990 })).toBe(1_990);
    expect(lineAmount({ unitPrice: 2_590, quantity: 1.5 })).toBe(3_885);
    expect(lineAmount({ unitPrice: 333.33, quantity: 3 })).toBe(1_000);
    expect(lineAmount({ unitPrice: 10_000, quantity: 2, discount: 1_500 })).toBe(18_500);
  });

  it("computes SII-style totals with IVA once on the net", () => {
    const totals = invoiceTotals([
      { unitPrice: 1_050, quantity: 1 },
      { unitPrice: 1_050, quantity: 1 },
      { unitPrice: 5_000, exempt: true },
    ]);
    // Per-line IVA would be 200 + 200 = 400; on the total net it is 399.
    expect(totals).toEqual({
      lines: [1_050, 1_050, 5_000],
      net: 2_100,
      exempt: 5_000,
      iva: 399,
      total: 7_499,
    });
  });

  it("handles an empty invoice and a custom rate", () => {
    expect(invoiceTotals([])).toEqual({ lines: [], net: 0, exempt: 0, iva: 0, total: 0 });
    expect(invoiceTotals([{ unitPrice: 1_000 }], 0.1).total).toBe(1_100);
  });
});

describe("amount bounds", () => {
  const MAX = Number.MAX_SAFE_INTEGER;

  it("throws a clear RangeError beyond Number.MAX_SAFE_INTEGER", () => {
    expect(() => roundClp(MAX + 2)).toThrow(/out of range/);
    expect(() => ivaFromNet(1e308)).toThrow(RangeError);
    expect(() => splitGross(-1e20)).toThrow(/within ±9007199254740991 pesos/);
    expect(() => grossFromNet(MAX)).toThrow(/Gross amount .* out of range/);
    expect(() =>
      invoiceTotals([{ unitPrice: MAX - 10 }, { unitPrice: MAX - 10, exempt: true }]),
    ).toThrow(/Total .* out of range/);
  });

  it("stays exact up to the limit, where float products would drift", () => {
    expect(ivaFromNet(MAX)).toBe(1_711_367_858_400_788);
    expect(ivaFromNet(-MAX)).toBe(-1_711_367_858_400_788);
    expect(splitGross(MAX)).toEqual({
      net: 7_569_075_003_984_026,
      iva: 1_438_124_250_756_965,
      gross: MAX,
    });
    expect(ivaFromNet(5_000_000_000_001)).toBe(950_000_000_000); // 950000000000.19
    expect(ivaFromNet(5_000_000_000_003)).toBe(950_000_000_001); // 950000000000.57 // 950000000000.19
    expect(netFromGross(1_190_000_000_000_000)).toBe(1_000_000_000_000_000);
  });
});

describe("roundClp above 1e15", () => {
  it("keeps every digit and still rounds halves", () => {
    expect(roundClp(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER);
    expect(roundClp(4_500_000_000_000_000.5)).toBe(4_500_000_000_000_001);
    expect(roundClp(-1_234_567_890_123_456)).toBe(-1_234_567_890_123_456);
  });
});
