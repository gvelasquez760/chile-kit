import { formatChileDate, toChileISODate } from "@gvelasquez760/chile-kit/date";
import {
  getIndicators,
  INDICATOR_CODES,
  type IndicatorValue,
} from "@gvelasquez760/chile-kit/indicators";

/** Snapshot of mindicador.cl/api taken when the site is built (see .github/workflows/pages.yml). */
interface Snapshot {
  fecha?: string;
  [code: string]: unknown;
}

const pesos = (v: IndicatorValue) =>
  `$${v.value.toLocaleString("es-CL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const longDate = (isoDate: string) => formatChileDate(`${isoDate}T12:00:00Z`, "long");

function table(values: readonly IndicatorValue[]): HTMLTableElement {
  const element = document.createElement("table");
  element.innerHTML = "<thead><tr><th>Indicator</th><th>Value (CLP)</th><th>Date</th></tr></thead>";
  const body = element.createTBody();
  for (const v of values) {
    const row = body.insertRow();
    for (const text of [v.name, pesos(v), longDate(v.date)]) row.insertCell().textContent = text;
  }
  return element;
}

/** Values from the build-time snapshot, or none when it is missing or malformed. */
async function snapshot(): Promise<{ values: IndicatorValue[]; takenAt: string } | undefined> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}indicators.json`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return undefined;
    const data = (await response.json()) as Snapshot;
    const values = INDICATOR_CODES.flatMap((code) => {
      const entry = data[code] as
        | { nombre?: unknown; fecha?: unknown; valor?: unknown }
        | undefined;
      if (typeof entry?.valor !== "number" || typeof entry.fecha !== "string") return [];
      const name = typeof entry.nombre === "string" ? entry.nombre : code;
      return [{ code, name, value: entry.valor, date: toChileISODate(entry.fecha) }];
    });
    const takenAt = typeof data.fecha === "string" ? toChileISODate(data.fecha) : "";
    return values.length > 0 && takenAt ? { values, takenAt } : undefined;
  } catch {
    return undefined;
  }
}

function note(text: string, retry: () => void): HTMLParagraphElement {
  const p = document.createElement("p");
  p.className = "note";
  p.textContent = `${text} `;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "retry";
  button.textContent = "Retry";
  button.addEventListener("click", retry);
  p.append(button);
  return p;
}

export default async function indicators(root: HTMLElement): Promise<void> {
  root.classList.add("play");
  root.setAttribute("aria-live", "polite");
  root.textContent = "Loading live values from mindicador.cl…";
  const retry = () => void indicators(root);
  try {
    const values = await getIndicators(undefined, { timeoutMs: 5000, cache: null });
    root.replaceChildren(table(Object.values(values)));
  } catch {
    const last = await snapshot();
    root.replaceChildren(
      ...(last
        ? [
            note(
              `mindicador.cl is not answering right now. Showing the last known values, from ${longDate(last.takenAt)}.`,
              retry,
            ),
            table(last.values),
          ]
        : [note("mindicador.cl is not answering right now. Try again in a moment.", retry)]),
    );
  }
}
