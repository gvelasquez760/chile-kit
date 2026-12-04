import { formatRutInput, isValidRut } from "chile-kit/rut";
import { inputWidget, show, t } from "./ui";

/** Index in `formatted` right after its `count`-th digit or K. */
function caretAfter(formatted: string, count: number): number {
  let seen = 0;
  for (let i = 0; i < formatted.length; i += 1) {
    if (seen === count) return i;
    if (/[0-9K]/.test(formatted[i] ?? "")) seen += 1;
  }
  return formatted.length;
}

export default function rutInput(root: HTMLElement): void {
  inputWidget(
    root,
    {
      label: t("Type a RUT, digit by digit", "Escribe un RUT, dígito por dígito"),
      value: "",
      placeholder: "12.345.678-5",
    },
    (_value, output) => {
      const input = root.querySelector("input") as HTMLInputElement;
      const typed = input.value
        .slice(0, input.selectionStart ?? undefined)
        .replace(/[^0-9kK]/g, "");
      input.value = formatRutInput(input.value);
      const caret = caretAfter(input.value, typed.length);
      if (document.activeElement === input) input.setSelectionRange(caret, caret);
      show(output, [
        input.value.length < 3
          ? t("Keep typing…", "Sigue escribiendo…")
          : isValidRut(input.value)
            ? t("✓ valid RUT", "✓ RUT válido")
            : t("✗ not valid yet", "✗ todavía no es válido"),
        `formatRutInput → ${JSON.stringify(input.value)}`,
      ]);
    },
  );
}
