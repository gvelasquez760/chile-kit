import { fmtClp, formatCLP, formatNumber } from "chile-kit/clp";
import { inputWidget, show, t } from "./ui";

export default function clp(root: HTMLElement): void {
  inputWidget(
    root,
    { label: t("Amount", "Monto"), value: "1234567.6", type: "number" },
    (value, output) => {
      const n = value === "" ? null : Number(value);
      show(output, [
        `formatCLP    → ${n === null ? "(empty)" : JSON.stringify(formatCLP(n))}`,
        `formatNumber → ${n === null ? "(empty)" : JSON.stringify(formatNumber(n))}`,
        `fmtClp       → ${JSON.stringify(fmtClp(n))}`,
      ]);
    },
  );
}
