import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  clpSchema,
  communeCodeSchema,
  personRutSchema,
  phoneSchema,
  regionCodeSchema,
  rutSchema,
} from "./zod.js";

/** First error message of a failed parse. */
function message(schema: z.ZodType, value: unknown): string | undefined {
  const result = schema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

describe("rutSchema", () => {
  it("outputs the canonical RUT", () => {
    expect(rutSchema.parse(" 12.345.678-5 ")).toBe("123456785");
    expect(rutSchema.parse("10.000.013-k")).toBe("10000013K");
    expect(rutSchema.parse("6-K")).toBe("6K");
  });

  it("rejects a wrong verifier or garbage in Spanish", () => {
    expect(message(rutSchema, "12.345.678-4")).toBe("RUT inválido");
    expect(message(rutSchema, "hola")).toBe("RUT inválido");
    expect(rutSchema.safeParse(12345678).success).toBe(false);
  });
});

describe("personRutSchema", () => {
  it("rejects short bodies that pass modulo 11", () => {
    expect(message(personRutSchema, "6-K")).toBe("RUT inválido");
    expect(personRutSchema.parse("12.345.678-5")).toBe("123456785");
  });
});

describe("phoneSchema", () => {
  it("outputs E.164 for mobiles and rejects landlines", () => {
    expect(phoneSchema.parse("9 1234 5678")).toBe("+56912345678");
    expect(phoneSchema.parse("+56 9 1234 5678")).toBe("+56912345678");
    expect(message(phoneSchema, "+56 2 2123 4567")).toBe("Celular chileno inválido");
  });
});

describe("clpSchema", () => {
  it("accepts whole non-negative pesos", () => {
    expect(clpSchema.parse(9990)).toBe(9990);
    expect(clpSchema.parse(0)).toBe(0);
    expect(z.coerce.number().pipe(clpSchema).parse("15000")).toBe(15000);
  });

  it("rejects decimals, negatives, huge and non-numbers", () => {
    expect(message(clpSchema, 10.5)).toBe("El monto debe ser en pesos enteros");
    expect(message(clpSchema, -1)).toBe("El monto no puede ser negativo");
    expect(message(clpSchema, 2 ** 60)).toBeDefined();
    expect(message(clpSchema, "100")).toBe("Monto inválido");
  });
});

describe("regionCodeSchema and communeCodeSchema", () => {
  it("output CUT codes", () => {
    expect(regionCodeSchema.parse("RM")).toBe("13");
    expect(regionCodeSchema.parse("XVI")).toBe("16");
    expect(communeCodeSchema.parse("nunoa")).toBe("13120");
    expect(communeCodeSchema.parse("13120")).toBe("13120");
  });

  it("reject unknown codes", () => {
    expect(message(regionCodeSchema, "ZZ")).toBe("Región inválida");
    expect(message(communeCodeSchema, "narnia")).toBe("Comuna inválida");
  });

  it("compose into a checkout form", () => {
    const address = z.object({
      rut: rutSchema,
      phone: phoneSchema,
      region: regionCodeSchema,
      commune: communeCodeSchema,
    });
    expect(
      address.parse({ rut: "12.345.678-5", phone: "912345678", region: "RM", commune: "nunoa" }),
    ).toEqual({ rut: "123456785", phone: "+56912345678", region: "13", commune: "13120" });
  });
});
