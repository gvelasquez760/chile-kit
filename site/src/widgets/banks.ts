import { ACCOUNT_TYPES, BANKS } from "@gvelasquez760/chile-kit/banks";

export default function banks(root: HTMLElement): void {
  const table = document.createElement("table");
  table.innerHTML =
    "<thead><tr><th>Code</th><th>Bank</th><th>Legal name</th><th>Also</th></tr></thead>";
  const body = table.createTBody();
  for (const bank of BANKS) {
    const row = body.insertRow();
    for (const text of [bank.code, bank.shortName, bank.name, bank.brands.join(", ")]) {
      row.insertCell().textContent = text;
    }
  }
  const types = document.createElement("p");
  types.textContent = `Account types: ${ACCOUNT_TYPES.map((t) => `${t.label} (${t.id})`).join(" · ")}`;
  root.replaceChildren(table, types);
}
