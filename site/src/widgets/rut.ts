import { formatRut, isValidRut, normalizeRut } from "chile-kit/rut";
import { inputWidget, show, t } from "./ui";

export default function rut(root: HTMLElement): void {
  inputWidget(
    root,
    { label: t("Type a RUT", "Escribe un RUT"), value: "12.345.678-5" },
    (value, output) => {
      const valid = isValidRut(value);
      show(output, [
        valid ? t("✓ valid RUT", "✓ RUT válido") : t("✗ invalid RUT", "✗ RUT inválido"),
        `isValidRut   → ${valid}`,
        `normalizeRut → ${JSON.stringify(normalizeRut(value))}`,
        `formatRut    → ${JSON.stringify(formatRut(value))}`,
      ]);
    },
  );
}
