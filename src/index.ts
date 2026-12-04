// @gvelasquez760/chile-kit — Chilean formatting, validation and reference data.
// Root barrel; every module is also its own subpath export
// ("@gvelasquez760/chile-kit/rut", "/clp", "/regions", …).

export type { AccountType, AccountTypeId, Bank, BankLookupOptions } from "./banks.js";
export { ACCOUNT_TYPES, BANKS, findBank, getAccountType, getBank } from "./banks.js";
export { fmtClp, fmtNumber, formatCLP, formatNumber } from "./clp.js";
export type { ChileDateParts, ChileDateStyle, DateInput } from "./date.js";
export {
  CHILE_TIME_ZONE,
  chileToday,
  formatChileDate,
  formatChileDateTime,
  formatChileTime,
  getChileDateParts,
  toChileISODate,
} from "./date.js";
export type {
  GetIndicatorOptions,
  IndicatorCache,
  IndicatorCode,
  IndicatorErrorReason,
  IndicatorSource,
  IndicatorValue,
} from "./indicators.js";
export {
  cmfSource,
  createMemoryCache,
  getIndicator,
  getIndicators,
  INDICATOR_CODES,
  IndicatorError,
  mindicadorSource,
} from "./indicators.js";
export type { InvoiceLine, InvoiceTotals, IvaBreakdown } from "./iva.js";
export {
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
export { titleCaseName } from "./name.js";
export { formatChileanPhone, isValidChileanMobile, normalizeChileanPhone } from "./phone.js";
export type { Commune, Province, Region, SearchCommunesOptions } from "./regions.js";
export {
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
export type { IsValidRutOptions } from "./rut.js";
export { formatRut, formatRutInput, isValidRut, normalizeRut, rutCheckDigit } from "./rut.js";
export { buildWaLink } from "./wa.js";
