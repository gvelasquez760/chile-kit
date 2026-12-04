import { describe, expect, it } from "vitest";
import { ACCOUNT_TYPES, BANKS, type Bank, findBank, getAccountType, getBank } from "./banks.js";

describe("BANKS", () => {
  it("has unique three-digit codes, sorted", () => {
    const codes = BANKS.map((b) => b.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect([...codes].sort()).toEqual(codes);
    for (const code of codes) expect(code).toMatch(/^\d{3}$/);
  });

  it("includes the main retail banks with their CMF codes", () => {
    expect(getBank("001")?.shortName).toBe("Banco de Chile");
    expect(getBank("012")?.shortName).toBe("BancoEstado");
    expect(getBank("016")?.shortName).toBe("BCI");
    expect(getBank("037")?.shortName).toBe("Santander");
    expect(getBank("039")?.shortName).toBe("Itaú");
    expect(getBank("014")?.shortName).toBe("Scotiabank");
  });
});

describe("getBank", () => {
  it("accepts codes with or without leading zeros", () => {
    expect(getBank(12)?.code).toBe("012");
    expect(getBank("12")?.code).toBe("012");
    expect(getBank(" 001 ")?.code).toBe("001");
  });

  it("returns undefined for unknown codes", () => {
    expect(getBank("999")).toBeUndefined();
    expect(getBank(null)).toBeUndefined();
  });
});

describe("findBank", () => {
  it("matches legal names, short names and brands, ignoring accents and case", () => {
    expect(findBank("bancoestado")?.code).toBe("012");
    expect(findBank("Banco del Estado de Chile")?.code).toBe("012");
    expect(findBank("itau")?.code).toBe("039");
    expect(findBank("Banco Edwards")?.code).toBe("001");
    expect(findBank("banefe")?.code).toBe("037");
    expect(findBank("TBanc")?.code).toBe("016");
  });

  it("returns undefined for no match", () => {
    expect(findBank("Banco Imaginario")).toBeUndefined();
    expect(findBank("--")).toBeUndefined();
    expect(findBank("")).toBeUndefined();
    expect(findBank(undefined)).toBeUndefined();
  });
});

describe("account types", () => {
  it("lists the four types transfer forms use", () => {
    expect(ACCOUNT_TYPES.map((t) => t.id)).toEqual(["checking", "demand", "rut", "savings"]);
    expect(getAccountType("rut")?.label).toBe("CuentaRUT");
    expect(getAccountType("checking")?.label).toBe("Cuenta corriente");
    expect(getAccountType("other")).toBeUndefined();
    expect(getAccountType(null)).toBeUndefined();
  });
});

describe("custom bank lists", () => {
  const mine: Bank = { code: "099", name: "Banco Nuevo", shortName: "Nuevo", brands: ["NuevoPay"] };
  const banks = [...BANKS, mine];

  it("finds a bank that is not in this release", () => {
    expect(getBank(99, { banks })).toBe(mine);
    expect(findBank("nuevopay", { banks })).toBe(mine);
    expect(findBank("Nuevo", { banks })).toBe(mine);
    expect(getBank(99)).toBeUndefined();
  });

  it("lets a custom entry take a former code", () => {
    const reused: Bank = { code: "049", name: "Otro", shortName: "Otro", brands: [] };
    expect(getBank("049", { banks: [...BANKS, reused] })).toBe(reused);
    expect(getBank("049", { banks: [mine] })).toBeUndefined();
  });
});
