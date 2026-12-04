// Banks operating in Chile, with the three-digit institution code (código
// SBIF, now administered by the CMF) that transfer forms and payroll / bulk
// payment files use to identify the destination bank.
//
// Source: CMF, "Entidades fiscalizadas — Bancos"
// https://www.cmfchile.cl/portal/principal/623/w4-propertyvalue-29280.html
// (checked 2026-12-04). Only CMF-supervised banks are listed; cooperatives
// and prepaid-card issuers that also receive transfers are not banks and are
// left out on purpose.

/** A bank that can receive a transfer. */
export interface Bank {
  /** Three-digit CMF/SBIF code: `"012"`. */
  readonly code: string;
  /** Legal name as registered with the CMF. */
  readonly name: string;
  /** Name people use: `"BancoEstado"`, `"BCI"`. */
  readonly shortName: string;
  /** Other brands the same bank operates under (same code). */
  readonly brands: readonly string[];
}

/** CMF-supervised banks, sorted by code. */
export const BANKS: readonly Bank[] = [
  {
    code: "001",
    name: "Banco de Chile",
    shortName: "Banco de Chile",
    brands: ["Banco Edwards", "Citi", "Atlas", "CrediChile"],
  },
  { code: "009", name: "Banco Internacional", shortName: "Banco Internacional", brands: [] },
  { code: "012", name: "Banco del Estado de Chile", shortName: "BancoEstado", brands: [] },
  { code: "014", name: "Scotiabank Chile", shortName: "Scotiabank", brands: ["BancoDesarrollo"] },
  {
    code: "016",
    name: "Banco de Crédito e Inversiones",
    shortName: "BCI",
    brands: ["TBanc", "Banco Nova"],
  },
  { code: "028", name: "Banco BICE", shortName: "BICE", brands: [] },
  { code: "031", name: "HSBC Bank (Chile)", shortName: "HSBC", brands: [] },
  { code: "037", name: "Banco Santander-Chile", shortName: "Santander", brands: ["Banefe"] },
  { code: "039", name: "Banco Itaú Chile", shortName: "Itaú", brands: [] },
  { code: "041", name: "JP Morgan Chase Bank, N. A.", shortName: "JP Morgan", brands: [] },
  { code: "051", name: "Banco Falabella", shortName: "Banco Falabella", brands: [] },
  { code: "053", name: "Banco Ripley", shortName: "Banco Ripley", brands: [] },
  { code: "055", name: "Banco Consorcio", shortName: "Banco Consorcio", brands: [] },
  { code: "059", name: "Banco BTG Pactual Chile", shortName: "BTG Pactual", brands: [] },
  {
    code: "060",
    name: "China Construction Bank, Agencia en Chile",
    shortName: "China Construction Bank",
    brands: [],
  },
  { code: "061", name: "Bank of China, Agencia en Chile", shortName: "Bank of China", brands: [] },
  { code: "062", name: "Tanner Banco Digital", shortName: "Tanner", brands: [] },
  { code: "063", name: "Tenpo Bank Chile", shortName: "Tenpo", brands: [] },
];

/** Account types a Chilean transfer form asks for. */
export type AccountTypeId = "checking" | "demand" | "savings" | "rut";

/** An account type with its Spanish label. */
export interface AccountType {
  readonly id: AccountTypeId;
  /** Label as shown in Chilean banking UIs. */
  readonly label: string;
}

/**
 * Account types, in the order transfer forms list them. `rut` is
 * BancoEstado's CuentaRUT: technically a demand account, but every form lists
 * it on its own because users know it by that name.
 */
export const ACCOUNT_TYPES: readonly AccountType[] = [
  { id: "checking", label: "Cuenta corriente" },
  { id: "demand", label: "Cuenta vista" },
  { id: "rut", label: "CuentaRUT" },
  { id: "savings", label: "Cuenta de ahorro" },
];

for (const bank of BANKS) Object.freeze(Object.freeze(bank).brands);
Object.freeze(BANKS);
for (const type of ACCOUNT_TYPES) Object.freeze(type);
Object.freeze(ACCOUNT_TYPES);

/**
 * Codes of banks merged into another one: Banco Security (049) into Banco BICE
 * (CMF Resolución Exenta N° 10940, 2025-10-20).
 */
const FORMER_CODES: Readonly<Record<string, string>> = { "049": "028" };

/** Names people still use for a bank: merged banks and former names. */
const FORMER_NAMES: Readonly<Record<string, readonly string[]>> = {
  "028": ["Banco Security"],
  "039": ["Itaú Corpbanca", "Corpbanca"],
};

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Options for {@link getBank} and {@link findBank}: search your own list,
 * for a bank that opened after this release or a private label of your own:
 * `findBank("Mi Banco", { banks: [...BANKS, myBank] })`.
 */
export interface BankLookupOptions {
  /** Banks to search. Default {@link BANKS}. */
  readonly banks?: readonly Bank[];
}

/**
 * Look up a bank by code: `"012"`, `"12"` or `12`. The code of a merged bank
 * gives the bank that absorbed it: `"049"` (Banco Security) → Banco BICE.
 */
export function getBank(
  code: string | number | null | undefined,
  options: BankLookupOptions = {},
): Bank | undefined {
  if (code == null) return undefined;
  const banks = options.banks ?? BANKS;
  const key = String(code).trim().padStart(3, "0");
  return (
    banks.find((bank) => bank.code === key) ?? banks.find((bank) => bank.code === FORMER_CODES[key])
  );
}

/** Folded name without a leading "Banco", so "Falabella" matches "Banco Falabella". */
function nameKey(value: string): string {
  return fold(value).replace(/^banco/, "");
}

/**
 * Find a bank by legal name, short name, brand or former name, ignoring case,
 * accents, punctuation and a leading "Banco": `"bancoestado"`, `"Falabella"`,
 * `"Banco Edwards"` (→ Banco de Chile), `"Security"` (→ Banco BICE), `"itau"`.
 */
export function findBank(
  name: string | null | undefined,
  options: BankLookupOptions = {},
): Bank | undefined {
  if (!name) return undefined;
  const key = nameKey(name);
  if (!key) return undefined;
  return (options.banks ?? BANKS).find((bank) =>
    [bank.name, bank.shortName, ...bank.brands, ...(FORMER_NAMES[bank.code] ?? [])].some(
      (candidate) => nameKey(candidate) === key,
    ),
  );
}

/** Look up an account type by id. */
export function getAccountType(id: string | null | undefined): AccountType | undefined {
  return ACCOUNT_TYPES.find((type) => type.id === id);
}
