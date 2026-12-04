// Chilean IVA (impuesto al valor agregado) helpers.
//
// Every amount is an integer number of pesos: CLP has no cents, and SII
// documents (facturas, boletas) carry integer amounts. Rounding is half up
// (half away from zero for negative amounts, e.g. credit notes), the rule SII
// uses for electronic tax documents. Rates are computed in exact integer
// arithmetic, so `ivaFromNet(1050)` is always 200, never 199 from a
// floating-point 199.4999….

/** Chile's general IVA rate: 19%. */
export const IVA_RATE = 0.19;

/** Round to whole pesos, half away from zero: `199.5` → `200`, `-0.5` → `-1`. */
export function roundClp(amount: number): number {
  if (!Number.isFinite(amount)) throw new RangeError(`Invalid amount: ${amount}`);
  // toPrecision(15) drops binary noise first: 1.005 * 1000 = 1004.9999999999999 → 1005.
  const abs = Number(Math.abs(amount).toPrecision(15));
  const rounded = Math.floor(abs + 0.5);
  return amount < 0 && rounded !== 0 ? -rounded : rounded;
}

/** Rate as integer basis points (0.19 → 1900), validated. */
function basisPoints(rate: number): number {
  if (!Number.isFinite(rate) || rate < 0 || rate >= 1) {
    throw new RangeError(`IVA rate must be in [0, 1): ${rate}`);
  }
  return Math.round(rate * 10_000);
}

/** Exact `round(numerator / denominator)`, half away from zero, for integers. */
function divRound(numerator: number, denominator: number): number {
  const sign = numerator < 0 ? -1 : 1;
  const n = Math.abs(numerator);
  const q = Math.floor(n / denominator);
  const r = n - q * denominator;
  const result = 2 * r >= denominator ? q + 1 : q;
  return result === 0 ? 0 : sign * result;
}

/** IVA on a net amount: `ivaFromNet(10_000)` → `1_900`. */
export function ivaFromNet(net: number, rate: number = IVA_RATE): number {
  return divRound(roundClp(net) * basisPoints(rate), 10_000);
}

/** Gross (IVA included) from net: `grossFromNet(10_000)` → `11_900`. */
export function grossFromNet(net: number, rate: number = IVA_RATE): number {
  return roundClp(net) + ivaFromNet(net, rate);
}

/**
 * Net from a gross (IVA-included) amount: `netFromGross(11_900)` → `10_000`.
 * Rounded to whole pesos; pair it with {@link ivaFromGross} so that
 * `net + iva === gross` always holds.
 */
export function netFromGross(gross: number, rate: number = IVA_RATE): number {
  const bp = basisPoints(rate);
  return divRound(roundClp(gross) * 10_000, 10_000 + bp);
}

/** IVA contained in a gross amount: `gross - netFromGross(gross)`. */
export function ivaFromGross(gross: number, rate: number = IVA_RATE): number {
  return roundClp(gross) - netFromGross(gross, rate);
}

/** A gross amount split into its parts; `net + iva === gross`. */
export interface IvaBreakdown {
  readonly net: number;
  readonly iva: number;
  readonly gross: number;
}

/** Split a gross price into net and IVA: `splitGross(9_990)` → `{ net: 8_395, iva: 1_595, gross: 9_990 }`. */
export function splitGross(gross: number, rate: number = IVA_RATE): IvaBreakdown {
  const total = roundClp(gross);
  const net = netFromGross(total, rate);
  return { net, iva: total - net, gross: total };
}

/** One invoice line. Prices are net (IVA excluded), as on a factura. */
export interface InvoiceLine {
  /** Net unit price; may carry decimals (SII allows them on the unit price). */
  readonly unitPrice: number;
  /** Quantity; may carry decimals (e.g. 1.5 kg). Default `1`. */
  readonly quantity?: number;
  /** Discount on the whole line, in pesos. Default `0`. */
  readonly discount?: number;
  /** IVA-exempt line (exento): counted in `exempt`, not in `net`. */
  readonly exempt?: boolean;
}

/** Totals of an invoice, SII-style. `total === net + iva + exempt`. */
export interface InvoiceTotals {
  /** Rounded amount of each line, in input order. */
  readonly lines: readonly number[];
  /** Sum of taxable lines (monto neto). */
  readonly net: number;
  /** Sum of exempt lines (monto exento). */
  readonly exempt: number;
  /** IVA on `net`, computed once on the total, not per line. */
  readonly iva: number;
  /** Amount payable (monto total). */
  readonly total: number;
}

/**
 * Line amount: `quantity × unitPrice − discount`, rounded to whole pesos.
 * `lineAmount({ unitPrice: 1_990, quantity: 3 })` → `5_970`.
 */
export function lineAmount(line: InvoiceLine): number {
  const { unitPrice, quantity = 1, discount = 0 } = line;
  return roundClp(unitPrice * quantity - discount);
}

/**
 * Invoice totals with SII rounding: each line is rounded to whole pesos,
 * taxable lines are summed into `net`, and IVA is computed ONCE on that net
 * (rounding IVA per line can drift by a peso per line).
 */
export function invoiceTotals(
  lines: readonly InvoiceLine[],
  rate: number = IVA_RATE,
): InvoiceTotals {
  let net = 0;
  let exempt = 0;
  const amounts = lines.map((line) => {
    const amount = lineAmount(line);
    if (line.exempt) exempt += amount;
    else net += amount;
    return amount;
  });
  const iva = ivaFromNet(net, rate);
  return { lines: amounts, net, exempt, iva, total: net + iva + exempt };
}
