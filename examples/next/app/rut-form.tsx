"use client";

import { formatRutInput, isValidRut } from "@gvelasquez760/chile-kit/rut";
import { useState } from "react";

/** Index in `formatted` right after its `count`-th digit or K. */
function caretAfter(formatted: string, count: number): number {
  let seen = 0;
  for (let i = 0; i < formatted.length; i += 1) {
    if (seen === count) return i;
    if (/[0-9K]/.test(formatted[i] ?? "")) seen += 1;
  }
  return formatted.length;
}

export function RutForm() {
  const [rut, setRut] = useState("");
  const [touched, setTouched] = useState(false);
  // People's RUTs start around 1.000.000: rejects short typos that pass modulo 11.
  const valid = isValidRut(rut, { minBody: 1_000_000 });
  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <label>
        RUT{" "}
        <input
          value={rut}
          autoComplete="off"
          placeholder="12.345.678-5"
          aria-invalid={touched && !valid}
          onBlur={() => setTouched(true)}
          onChange={(event) => {
            const input = event.target;
            const next = formatRutInput(input.value);
            const typed = input.value
              .slice(0, input.selectionStart ?? undefined)
              .replace(/[^0-9kK]/g, "");
            // Write the DOM first so React keeps the caret, even when the value did not change.
            input.value = next;
            const caret = caretAfter(next, typed.length);
            input.setSelectionRange(caret, caret);
            setRut(next);
          }}
        />
      </label>{" "}
      {touched && rut && <span>{valid ? "✓ válido" : "✗ inválido"}</span>}
    </form>
  );
}
