import { buildWaLink } from "@gvelasquez760/chile-kit/wa";
import { inputWidget, show } from "./ui";

export default function wa(root: HTMLElement): void {
  inputWidget(root, { label: "Phone number", value: "+56 9 1234 5678" }, (value, output) => {
    const link = buildWaLink(value, "Hola, ¿sigue disponible?");
    show(output, [link ? `✓ ${link}` : "✗ null (no digits)"]);
  });
}
