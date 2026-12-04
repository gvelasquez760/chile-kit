import {
  formatChileDate,
  formatChileDateTime,
  formatChileTime,
  toChileISODate,
} from "chile-kit/date";
import { inputWidget, show, t } from "./ui";

export default function date(root: HTMLElement): void {
  const now = `${new Date().toISOString().slice(0, 19)}Z`;
  inputWidget(
    root,
    { label: t("Instant (ISO, UTC)", "Instante (ISO, UTC)"), value: now },
    (value, output) => {
      if (!toChileISODate(value))
        return show(output, [t("✗ not a valid date", "✗ no es una fecha válida")]);
      show(output, [
        `toChileISODate        → ${toChileISODate(value)}`,
        `formatChileDate short → ${formatChileDate(value)}`,
        `formatChileDate long  → ${formatChileDate(value, "long")}`,
        `formatChileDate full  → ${formatChileDate(value, "full")}`,
        `formatChileTime       → ${formatChileTime(value)}`,
        `formatChileDateTime   → ${formatChileDateTime(value, "medium")}`,
      ]);
    },
  );
}
