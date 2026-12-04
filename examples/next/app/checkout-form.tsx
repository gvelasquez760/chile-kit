"use client";
// A Chilean checkout: RUT, mobile, region and commune validated with chile-kit/zod,
// totals with IVA in pesos. The schemas output what you store: "123456785",
// "+56912345678", CUT codes "13" and "13120".

import { zodResolver } from "@hookform/resolvers/zod";
import { formatCLP } from "chile-kit/clp";
import { grossFromNet, ivaFromNet } from "chile-kit/iva";
import { getCommunesByRegion, REGIONS } from "chile-kit/regions";
import { formatRutInput } from "chile-kit/rut";
import { communeCodeSchema, personRutSchema, phoneSchema, regionCodeSchema } from "chile-kit/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const checkout = z.object({
  rut: personRutSchema,
  phone: phoneSchema,
  region: regionCodeSchema,
  commune: communeCodeSchema,
});
type CheckoutInput = z.input<typeof checkout>;
type CheckoutOrder = z.output<typeof checkout>;

const NET = 25_210; // net price of the cart, IVA excluded

export function CheckoutForm() {
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutInput, unknown, CheckoutOrder>({
    resolver: zodResolver(checkout),
    defaultValues: { rut: "", phone: "", region: "13", commune: "" },
  });
  const region = watch("region");

  return (
    <form onSubmit={handleSubmit(setOrder)} noValidate>
      <label>
        RUT{" "}
        <input
          {...register("rut", {
            // Format as the user types: "123456785" → "12.345.678-5".
            setValueAs: (value: string) => formatRutInput(value),
            onChange: (event) => {
              event.target.value = formatRutInput(event.target.value);
            },
          })}
          placeholder="12.345.678-5"
          autoComplete="off"
        />
      </label>
      {errors.rut && <p role="alert">{errors.rut.message}</p>}

      <label>
        Celular <input {...register("phone")} placeholder="9 1234 5678" inputMode="tel" />
      </label>
      {errors.phone && <p role="alert">{errors.phone.message}</p>}

      <label>
        Región{" "}
        <select {...register("region")}>
          {REGIONS.map((r) => (
            <option key={r.code} value={r.code}>
              {r.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Comuna{" "}
        <select {...register("commune")}>
          <option value="">Elige una comuna</option>
          {getCommunesByRegion(region).map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      {errors.commune && <p role="alert">{errors.commune.message}</p>}

      <p>
        Neto {formatCLP(NET)} · IVA {formatCLP(ivaFromNet(NET))} ·{" "}
        <strong>Total {formatCLP(grossFromNet(NET))}</strong>
      </p>
      <button type="submit">Pagar</button>
      {order && <pre>{JSON.stringify(order, null, 2)}</pre>}
    </form>
  );
}
