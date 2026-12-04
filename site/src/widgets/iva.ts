import { formatCLP } from "chile-kit/clp";
import { grossFromNet, ivaFromNet, splitGross } from "chile-kit/iva";
import { inputWidget, show, t } from "./ui";

export default function iva(root: HTMLElement): void {
  inputWidget(
    root,
    { label: t("Amount in pesos", "Monto en pesos"), value: "9990", type: "number" },
    (value, output) => {
      const n = Number(value);
      if (value === "" || !Number.isFinite(n))
        return show(output, [t("✗ type an amount", "✗ escribe un monto")]);
      const split = splitGross(n);
      show(output, [
        `${t("As net:  ", "Como neto:")} net ${formatCLP(Math.round(n))} + IVA ${formatCLP(ivaFromNet(n))} = ${formatCLP(grossFromNet(n))}`,
        `${t("As gross:", "Como bruto:")} net ${formatCLP(split.net)} + IVA ${formatCLP(split.iva)} = ${formatCLP(split.gross)}`,
      ]);
    },
  );
}
