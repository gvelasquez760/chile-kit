import { titleCaseName } from "@gvelasquez760/chile-kit/name";
import { inputWidget, show } from "./ui";

export default function name(root: HTMLElement): void {
  inputWidget(root, { label: "Name", value: "MARÍA DE LOS ÁNGELES PÉREZ" }, (value, output) => {
    show(output, [`titleCaseName → ${JSON.stringify(titleCaseName(value))}`]);
  });
}
