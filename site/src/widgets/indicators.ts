import { formatChileDate } from "@gvelasquez760/chile-kit/date";
import { getIndicators, type IndicatorValue } from "@gvelasquez760/chile-kit/indicators";

const pesos = (v: IndicatorValue) =>
  `$${v.value.toLocaleString("es-CL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default async function indicators(root: HTMLElement): Promise<void> {
  root.classList.add("play");
  root.textContent = "Loading live values from mindicador.cl…";
  try {
    const values = await getIndicators(undefined, { timeoutMs: 8000 });
    const table = document.createElement("table");
    table.innerHTML = "<thead><tr><th>Indicator</th><th>Value (CLP)</th><th>Date</th></tr></thead>";
    const body = table.createTBody();
    for (const v of Object.values(values)) {
      const row = body.insertRow();
      for (const text of [v.name, pesos(v), formatChileDate(`${v.date}T12:00:00Z`, "long")]) {
        row.insertCell().textContent = text;
      }
    }
    root.replaceChildren(table);
  } catch (error) {
    root.textContent = `mindicador.cl is not reachable right now (${String(error)}). The code below is what you would run; try again later.`;
  }
}
