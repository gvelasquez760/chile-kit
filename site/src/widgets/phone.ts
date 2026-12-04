import { formatChileanPhone, isValidChileanMobile, normalizeChileanPhone } from "chile-kit/phone";
import { inputWidget, show, t } from "./ui";

export default function phone(root: HTMLElement): void {
  inputWidget(
    root,
    { label: t("Phone number", "Número de celular"), value: "9 1234 5678" },
    (value, output) => {
      show(output, [
        isValidChileanMobile(value)
          ? t("✓ Chilean mobile", "✓ celular chileno")
          : t("✗ not a Chilean mobile", "✗ no es un celular chileno"),
        `normalizeChileanPhone → ${JSON.stringify(normalizeChileanPhone(value))}`,
        `formatChileanPhone    → ${JSON.stringify(formatChileanPhone(value))}`,
      ]);
    },
  );
}
