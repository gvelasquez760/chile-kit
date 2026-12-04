import {
  formatChileDate,
  formatChileDateTime,
  formatChileTime,
  toChileISODate,
} from "@gvelasquez760/chile-kit/date";
import { inputWidget, show } from "./ui";

export default function date(root: HTMLElement): void {
  const now = `${new Date().toISOString().slice(0, 19)}Z`;
  inputWidget(root, { label: "Instant (ISO, UTC)", value: now }, (value, output) => {
    if (!toChileISODate(value)) return show(output, ["✗ not a valid date"]);
    show(output, [
      `toChileISODate        → ${toChileISODate(value)}`,
      `formatChileDate short → ${formatChileDate(value)}`,
      `formatChileDate long  → ${formatChileDate(value, "long")}`,
      `formatChileDate full  → ${formatChileDate(value, "full")}`,
      `formatChileTime       → ${formatChileTime(value)}`,
      `formatChileDateTime   → ${formatChileDateTime(value, "medium")}`,
    ]);
  });
}
