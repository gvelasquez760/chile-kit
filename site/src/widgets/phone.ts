import {
  formatChileanPhone,
  isValidChileanMobile,
  normalizeChileanPhone,
} from "@gvelasquez760/chile-kit/phone";
import { inputWidget, show } from "./ui";

export default function phone(root: HTMLElement): void {
  inputWidget(root, { label: "Phone number", value: "9 1234 5678" }, (value, output) => {
    show(output, [
      isValidChileanMobile(value) ? "✓ Chilean mobile" : "✗ not a Chilean mobile",
      `normalizeChileanPhone → ${JSON.stringify(normalizeChileanPhone(value))}`,
      `formatChileanPhone    → ${JSON.stringify(formatChileanPhone(value))}`,
    ]);
  });
}
