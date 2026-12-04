import { formatCLP } from "@gvelasquez760/chile-kit/clp";
import { grossFromNet, ivaFromNet, splitGross } from "@gvelasquez760/chile-kit/iva";
import { inputWidget, show } from "./ui";

export default function iva(root: HTMLElement): void {
  inputWidget(
    root,
    { label: "Amount in pesos", value: "9990", type: "number" },
    (value, output) => {
      const n = Number(value);
      if (value === "" || !Number.isFinite(n)) return show(output, ["✗ type an amount"]);
      const split = splitGross(n);
      show(output, [
        `As net:   net ${formatCLP(Math.round(n))} + IVA ${formatCLP(ivaFromNet(n))} = ${formatCLP(grossFromNet(n))}`,
        `As gross: net ${formatCLP(split.net)} + IVA ${formatCLP(split.iva)} = ${formatCLP(split.gross)}`,
      ]);
    },
  );
}
