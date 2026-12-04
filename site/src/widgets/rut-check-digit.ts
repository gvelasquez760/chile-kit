import { formatRut, rutCheckDigit } from "chile-kit/rut";
import { inputWidget, show, t } from "./ui";

export default function rutCheckDigitWidget(root: HTMLElement): void {
  inputWidget(
    root,
    {
      label: t("RUT body, without the verifier", "Número del RUT, sin dígito verificador"),
      value: "12.345.678",
    },
    (value, output) => {
      const digit = rutCheckDigit(value);
      if (!digit)
        return show(output, [
          t("✗ 1 to 9 digits, not all zeros", "✗ de 1 a 9 dígitos, no todos ceros"),
        ]);
      const body = value.replace(/[.\s]/g, "");
      show(output, [`✓ DV ${digit}`, `formatRut → ${JSON.stringify(formatRut(body + digit))}`]);
    },
  );
}
