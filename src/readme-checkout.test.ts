// The "Build a Chilean checkout in 5 minutes" recipe from the README, run as written.
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { formatCLP } from "./clp.js";
import { grossFromNet, ivaFromNet } from "./iva.js";
import { getCommune } from "./regions.js";
import { communeCodeSchema, personRutSchema, phoneSchema, regionCodeSchema } from "./zod.js";

const Checkout = z.object({
  rut: personRutSchema,
  phone: phoneSchema,
  region: regionCodeSchema,
  commune: communeCodeSchema,
});

function placeOrder(form: unknown, net: number) {
  const result = Checkout.safeParse(form);
  if (!result.success) return { ok: false, errors: z.flattenError(result.error).fieldErrors };
  const order = result.data;
  return {
    ok: true,
    order,
    shipTo: getCommune(order.commune)?.name,
    summary: `Neto ${formatCLP(net)} + IVA ${formatCLP(ivaFromNet(net))} = ${formatCLP(grossFromNet(net))}`,
  };
}

describe("README checkout recipe", () => {
  it("returns canonical values and the total", () => {
    expect(
      placeOrder(
        { rut: "12.345.678-5", phone: "912345678", region: "RM", commune: "nunoa" },
        25_210,
      ),
    ).toEqual({
      ok: true,
      order: { rut: "123456785", phone: "+56912345678", region: "13", commune: "13120" },
      shipTo: "Ñuñoa",
      summary: "Neto $25.210 + IVA $4.790 = $30.000",
    });
  });

  it("returns Spanish errors per field", () => {
    expect(placeOrder({ rut: "1-9", phone: "22123456", region: "RM", commune: "x" }, 1)).toEqual({
      ok: false,
      errors: {
        rut: ["RUT inválido"],
        phone: ["Celular chileno inválido"],
        commune: ["Comuna inválida"],
      },
    });
  });
});
