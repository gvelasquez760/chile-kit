import { formatRut, isValidRut, normalizeRut } from "@gvelasquez760/chile-kit/rut";
import { inputWidget, show } from "./ui";

export default function rut(root: HTMLElement): void {
  inputWidget(root, { label: "Type a RUT", value: "12.345.678-5" }, (value, output) => {
    const valid = isValidRut(value);
    show(output, [
      valid ? "✓ valid RUT" : "✗ invalid RUT",
      `isValidRut   → ${valid}`,
      `normalizeRut → ${JSON.stringify(normalizeRut(value))}`,
      `formatRut    → ${JSON.stringify(formatRut(value))}`,
    ]);
  });
}
