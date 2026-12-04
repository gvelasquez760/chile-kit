"use client";

import { formatRut, isValidRut } from "@gvelasquez760/chile-kit/rut";
import { useState } from "react";

export function RutForm() {
  const [rut, setRut] = useState("");
  const valid = isValidRut(rut);
  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <label>
        RUT{" "}
        <input
          value={rut}
          onChange={(event) => setRut(event.target.value)}
          onBlur={() => valid && setRut(formatRut(rut))}
          placeholder="12.345.678-5"
          aria-invalid={rut !== "" && !valid}
        />
      </label>{" "}
      {rut && <span>{valid ? "✓ válido" : "✗ inválido"}</span>}
    </form>
  );
}
